from fastapi import APIRouter, HTTPException, UploadFile, File
from database import get_db, row_to_dict
from models.asset import AssetCreate, AssetOut
import os
import uuid

router = APIRouter(prefix="/api/assets", tags=["assets"])


@router.get("", response_model=list[AssetOut])
async def list_assets(type: str = None, search: str = None):
    async with get_db() as db:
        query = "SELECT * FROM assets WHERE 1=1"
        params = []
        if type:
            query += " AND type = ?"
            params.append(type)
        if search:
            query += " AND name LIKE ?"
            params.append(f"%{search}%")
        query += " ORDER BY created_at DESC"
        cursor = await db.execute(query, params)
        rows = await cursor.fetchall()
        return [await row_to_dict(r) for r in rows]


@router.post("", response_model=AssetOut)
async def create_asset(asset: AssetCreate):
    async with get_db() as db:
        cursor = await db.execute(
            "INSERT INTO assets (name, type, size, path, url, mime_type) VALUES (?, ?, ?, ?, ?, ?)",
            (asset.name, asset.type, asset.size, asset.path, asset.url, asset.mime_type),
        )
        await db.commit()
        cursor = await db.execute("SELECT * FROM assets WHERE id = ?", (cursor.lastrowid,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.post("/upload")
async def upload_asset(file: UploadFile = File(...)):
    # Save uploaded file to local storage
    upload_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
    os.makedirs(upload_dir, exist_ok=True)

    ext = os.path.splitext(file.filename)[1]
    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(upload_dir, unique_name)

    content = await file.read()
    size = len(content)

    with open(file_path, "wb") as f:
        f.write(content)

    url = f"/uploads/{unique_name}"

    async with get_db() as db:
        cursor = await db.execute(
            "INSERT INTO assets (name, type, size, path, url, mime_type) VALUES (?, ?, ?, ?, ?, ?)",
            (file.filename, file.content_type or "application/octet-stream", size, file_path, url, file.content_type),
        )
        await db.commit()
        cursor = await db.execute("SELECT * FROM assets WHERE id = ?", (cursor.lastrowid,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.delete("/{asset_id}")
async def delete_asset(asset_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM assets WHERE id = ?", (asset_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Asset not found")
        d = await row_to_dict(row)
        # Delete physical file
        if d.get("path") and os.path.exists(d["path"]):
            os.remove(d["path"])
        await db.execute("DELETE FROM assets WHERE id = ?", (asset_id,))
        await db.commit()
        return {"message": "Asset deleted"}
