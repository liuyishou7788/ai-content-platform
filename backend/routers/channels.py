from fastapi import APIRouter, HTTPException
from database import get_db, row_to_dict
from models.channel import ChannelCreate, ChannelOut, ChannelUpdate
from models.task import TaskCreate, TaskOut, TaskUpdate

router = APIRouter(prefix="/api/channels", tags=["channels"])


@router.get("", response_model=list[ChannelOut])
async def list_channels(platform: str = None, status: str = None):
    async with get_db() as db:
        query = "SELECT * FROM channels WHERE 1=1"
        params = []
        if platform:
            query += " AND platform = ?"
            params.append(platform)
        if status:
            query += " AND status = ?"
            params.append(status)
        query += " ORDER BY created_at DESC"
        cursor = await db.execute(query, params)
        rows = await cursor.fetchall()
        return [await row_to_dict(r) for r in rows]


@router.post("", response_model=ChannelOut)
async def create_channel(channel: ChannelCreate):
    async with get_db() as db:
        cursor = await db.execute(
            "INSERT INTO channels (name, platform, member_count, description, avatar_url, status) VALUES (?, ?, ?, ?, ?, ?)",
            (channel.name, channel.platform, channel.member_count, channel.description, channel.avatar_url, channel.status),
        )
        await db.commit()
        cursor = await db.execute("SELECT * FROM channels WHERE id = ?", (cursor.lastrowid,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.get("/{channel_id}", response_model=ChannelOut)
async def get_channel(channel_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM channels WHERE id = ?", (channel_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Channel not found")
        return await row_to_dict(row)


@router.put("/{channel_id}", response_model=ChannelOut)
async def update_channel(channel_id: int, channel: ChannelUpdate):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM channels WHERE id = ?", (channel_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Channel not found")

        updates = {k: v for k, v in channel.model_dump().items() if v is not None}
        if updates:
            set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
            await db.execute(
                f"UPDATE channels SET {set_clause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                (*updates.values(), channel_id),
            )
            await db.commit()

        cursor = await db.execute("SELECT * FROM channels WHERE id = ?", (channel_id,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.delete("/{channel_id}")
async def delete_channel(channel_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM channels WHERE id = ?", (channel_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Channel not found")
        await db.execute("DELETE FROM channels WHERE id = ?", (channel_id,))
        await db.commit()
        return {"message": "Channel deleted"}


# ─── Tasks ────────────────────────────────────────────────────────────────────

tasks_router = APIRouter(prefix="/api/tasks", tags=["tasks"])


@tasks_router.get("", response_model=list[TaskOut])
async def list_tasks(status: str = None, channel_id: int = None):
    async with get_db() as db:
        query = "SELECT * FROM tasks WHERE 1=1"
        params = []
        if status:
            query += " AND status = ?"
            params.append(status)
        if channel_id:
            query += " AND channel_id = ?"
            params.append(channel_id)
        query += " ORDER BY created_at DESC"
        cursor = await db.execute(query, params)
        rows = await cursor.fetchall()
        return [await row_to_dict(r) for r in rows]


@tasks_router.post("", response_model=TaskOut)
async def create_task(task: TaskCreate):
    async with get_db() as db:
        cursor = await db.execute(
            "INSERT INTO tasks (name, type, status, channel_id, description, due_date) VALUES (?, ?, ?, ?, ?, ?)",
            (task.name, task.type, task.status, task.channel_id, task.description, task.due_date),
        )
        await db.commit()
        cursor = await db.execute("SELECT * FROM tasks WHERE id = ?", (cursor.lastrowid,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@tasks_router.get("/{task_id}", response_model=TaskOut)
async def get_task(task_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Task not found")
        return await row_to_dict(row)


@tasks_router.put("/{task_id}", response_model=TaskOut)
async def update_task(task_id: int, task: TaskUpdate):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Task not found")

        updates = {k: v for k, v in task.model_dump().items() if v is not None}
        if updates:
            set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
            await db.execute(
                f"UPDATE tasks SET {set_clause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                (*updates.values(), task_id),
            )
            await db.commit()

        cursor = await db.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@tasks_router.delete("/{task_id}")
async def delete_task(task_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Task not found")
        await db.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
        await db.commit()
        return {"message": "Task deleted"}
