from fastapi import APIRouter, HTTPException
from database import get_db, row_to_dict
from models.user import UserCreate, UserOut, UserUpdate
import json

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.get("/me", response_model=UserOut)
async def get_me():
    async with get_db() as db:
        # Return a default demo user for now
        cursor = await db.execute("SELECT * FROM users LIMIT 1")
        row = await cursor.fetchone()
        if not row:
            # Create default user
            await db.execute(
                "INSERT INTO users (name, email, role) VALUES (?, ?, ?)",
                ("Demo User", "demo@example.com", "admin"),
            )
            await db.commit()
            cursor = await db.execute("SELECT * FROM users WHERE email = ?", ("demo@example.com",))
            row = await cursor.fetchone()
        return await row_to_dict(row)


@router.post("/login")
async def login(email: str, password: str = ""):
    # Demo login - in production, verify password
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM users WHERE email = ?", (email,))
        row = await cursor.fetchone()
        if not row:
            # Auto-register demo user
            await db.execute(
                "INSERT INTO users (name, email, role) VALUES (?, ?, ?)",
                (email.split("@")[0], email, "user"),
            )
            await db.commit()
            cursor = await db.execute("SELECT * FROM users WHERE email = ?", (email,))
            row = await cursor.fetchone()
        return await row_to_dict(row)


@router.get("/users", response_model=list[UserOut])
async def list_users():
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM users ORDER BY created_at DESC")
        rows = await cursor.fetchall()
        return [await row_to_dict(r) for r in rows]


@router.post("/users", response_model=UserOut)
async def create_user(user: UserCreate):
    async with get_db() as db:
        cursor = await db.execute(
            "INSERT INTO users (name, email, role, avatar) VALUES (?, ?, ?, ?)",
            (user.name, user.email, user.role, user.avatar),
        )
        await db.commit()
        cursor = await db.execute("SELECT * FROM users WHERE id = ?", (cursor.lastrowid,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.get("/users/{user_id}", response_model=UserOut)
async def get_user(user_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="User not found")
        return await row_to_dict(row)


@router.put("/users/{user_id}", response_model=UserOut)
async def update_user(user_id: int, user: UserUpdate):
    async with get_db() as db:
        current = await db.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        cur = await current.fetchone()
        if not cur:
            raise HTTPException(status_code=404, detail="User not found")

        updates = {k: v for k, v in user.model_dump().items() if v is not None}
        if updates:
            set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
            await db.execute(
                f"UPDATE users SET {set_clause} WHERE id = ?",
                (*updates.values(), user_id),
            )
            await db.commit()

        cursor = await db.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.delete("/users/{user_id}")
async def delete_user(user_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="User not found")
        await db.execute("DELETE FROM users WHERE id = ?", (user_id,))
        await db.commit()
        return {"message": "User deleted"}
