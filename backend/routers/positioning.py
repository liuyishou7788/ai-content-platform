from fastapi import APIRouter, HTTPException
from database import get_db, row_to_dict
from models.persona import PersonaCreate, PersonaOut, PersonaUpdate
from models.product import ProductCreate, ProductOut, ProductUpdate
from models.enterprise import EnterpriseCreate, EnterpriseOut, EnterpriseUpdate
from services.ai_service import ai_service
import json

router = APIRouter(prefix="/api/positioning", tags=["positioning"])


# ─── Personas ────────────────────────────────────────────────────────────────

@router.get("/personas", response_model=list[PersonaOut])
async def list_personas(category: str = None, search: str = None):
    async with get_db() as db:
        query = "SELECT * FROM personas WHERE 1=1"
        params = []
        if category:
            query += " AND category = ?"
            params.append(category)
        if search:
            query += " AND (name LIKE ? OR description LIKE ?)"
            params.extend([f"%{search}%", f"%{search}%"])
        query += " ORDER BY created_at DESC"
        cursor = await db.execute(query, params)
        rows = await cursor.fetchall()
        return [await row_to_dict(r) for r in rows]


@router.post("/personas", response_model=PersonaOut)
async def create_persona(persona: PersonaCreate):
    async with get_db() as db:
        tags_json = json.dumps(persona.tags)
        cursor = await db.execute(
            "INSERT INTO personas (name, category, description, tags, avatar) VALUES (?, ?, ?, ?, ?)",
            (persona.name, persona.category, persona.description, tags_json, persona.avatar),
        )
        await db.commit()
        cursor = await db.execute("SELECT * FROM personas WHERE id = ?", (cursor.lastrowid,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.get("/personas/{persona_id}", response_model=PersonaOut)
async def get_persona(persona_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM personas WHERE id = ?", (persona_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Persona not found")
        # Increment view count
        await db.execute("UPDATE personas SET view_count = view_count + 1 WHERE id = ?", (persona_id,))
        await db.commit()
        return await row_to_dict(row)


@router.put("/personas/{persona_id}", response_model=PersonaOut)
async def update_persona(persona_id: int, persona: PersonaUpdate):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM personas WHERE id = ?", (persona_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Persona not found")

        updates = {k: v for k, v in persona.model_dump().items() if v is not None}
        if "tags" in updates:
            updates["tags"] = json.dumps(updates["tags"])
        if updates:
            set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
            await db.execute(
                f"UPDATE personas SET {set_clause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                (*updates.values(), persona_id),
            )
            await db.commit()

        cursor = await db.execute("SELECT * FROM personas WHERE id = ?", (persona_id,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.delete("/personas/{persona_id}")
async def delete_persona(persona_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM personas WHERE id = ?", (persona_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Persona not found")
        await db.execute("DELETE FROM personas WHERE id = ?", (persona_id,))
        await db.commit()
        return {"message": "Persona deleted"}


@router.post("/personas/ai-build")
async def ai_build_persona(product_info: str = "", target_audience: str = ""):
    result = await ai_service.build_persona(product_info, target_audience)
    # Optionally save the generated persona
    if "name" in result:
        async with get_db() as db:
            tags = result.get("tags", [])
            tags_json = json.dumps(tags)
            personality = result.get("personality", "")
            description = result.get("description", "") + f"\n\n性格特点：{personality}"
            cursor = await db.execute(
                "INSERT INTO personas (name, category, description, tags) VALUES (?, ?, ?, ?)",
                (result.get("name"), result.get("category"), description, tags_json),
            )
            await db.commit()
            result["id"] = cursor.lastrowid
    return result


# ─── Products ───────────────────────────────────────────────────────────────

@router.get("/products", response_model=list[ProductOut])
async def list_products(category: str = None, search: str = None):
    async with get_db() as db:
        query = "SELECT * FROM products WHERE 1=1"
        params = []
        if category:
            query += " AND category = ?"
            params.append(category)
        if search:
            query += " AND (name LIKE ? OR description LIKE ?)"
            params.extend([f"%{search}%", f"%{search}%"])
        query += " ORDER BY created_at DESC"
        cursor = await db.execute(query, params)
        rows = await cursor.fetchall()
        return [await row_to_dict(r) for r in rows]


@router.post("/products", response_model=ProductOut)
async def create_product(product: ProductCreate):
    async with get_db() as db:
        tags_json = json.dumps(product.tags)
        highlights_json = json.dumps(product.highlights)
        cursor = await db.execute(
            "INSERT INTO products (name, category, description, tags, highlights) VALUES (?, ?, ?, ?, ?)",
            (product.name, product.category, product.description, tags_json, highlights_json),
        )
        await db.commit()
        cursor = await db.execute("SELECT * FROM products WHERE id = ?", (cursor.lastrowid,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.get("/products/{product_id}", response_model=ProductOut)
async def get_product(product_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM products WHERE id = ?", (product_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        return await row_to_dict(row)


@router.put("/products/{product_id}", response_model=ProductOut)
async def update_product(product_id: int, product: ProductUpdate):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM products WHERE id = ?", (product_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Product not found")

        updates = {k: v for k, v in product.model_dump().items() if v is not None}
        if "tags" in updates:
            updates["tags"] = json.dumps(updates["tags"])
        if "highlights" in updates:
            updates["highlights"] = json.dumps(updates["highlights"])
        if updates:
            set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
            await db.execute(
                f"UPDATE products SET {set_clause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                (*updates.values(), product_id),
            )
            await db.commit()

        cursor = await db.execute("SELECT * FROM products WHERE id = ?", (product_id,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.delete("/products/{product_id}")
async def delete_product(product_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM products WHERE id = ?", (product_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Product not found")
        await db.execute("DELETE FROM products WHERE id = ?", (product_id,))
        await db.commit()
        return {"message": "Product deleted"}


@router.post("/products/ai-extract-highlights")
async def ai_extract_highlights(product_description: str = ""):
    highlights = await ai_service.extract_product_highlights(product_description)
    return {"highlights": highlights}


# ─── Enterprises ─────────────────────────────────────────────────────────────

@router.get("/enterprises", response_model=list[EnterpriseOut])
async def list_enterprises(status: str = None, search: str = None):
    async with get_db() as db:
        query = "SELECT * FROM enterprises WHERE 1=1"
        params = []
        if status:
            query += " AND status = ?"
            params.append(status)
        if search:
            query += " AND (name LIKE ? OR industry LIKE ?)"
            params.extend([f"%{search}%", f"%{search}%"])
        query += " ORDER BY created_at DESC"
        cursor = await db.execute(query, params)
        rows = await cursor.fetchall()
        return [await row_to_dict(r) for r in rows]


@router.post("/enterprises", response_model=EnterpriseOut)
async def create_enterprise(enterprise: EnterpriseCreate):
    async with get_db() as db:
        cursor = await db.execute(
            "INSERT INTO enterprises (name, industry, target_market, market_position, business_model, status) VALUES (?, ?, ?, ?, ?, ?)",
            (
                enterprise.name, enterprise.industry, enterprise.target_market,
                enterprise.market_position, enterprise.business_model, enterprise.status,
            ),
        )
        await db.commit()
        cursor = await db.execute("SELECT * FROM enterprises WHERE id = ?", (cursor.lastrowid,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.get("/enterprises/{enterprise_id}", response_model=EnterpriseOut)
async def get_enterprise(enterprise_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM enterprises WHERE id = ?", (enterprise_id,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Enterprise not found")
        return await row_to_dict(row)


@router.put("/enterprises/{enterprise_id}", response_model=EnterpriseOut)
async def update_enterprise(enterprise_id: int, enterprise: EnterpriseUpdate):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM enterprises WHERE id = ?", (enterprise_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Enterprise not found")

        updates = {k: v for k, v in enterprise.model_dump().items() if v is not None}
        if updates:
            set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
            await db.execute(
                f"UPDATE enterprises SET {set_clause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                (*updates.values(), enterprise_id),
            )
            await db.commit()

        cursor = await db.execute("SELECT * FROM enterprises WHERE id = ?", (enterprise_id,))
        row = await cursor.fetchone()
        return await row_to_dict(row)


@router.delete("/enterprises/{enterprise_id}")
async def delete_enterprise(enterprise_id: int):
    async with get_db() as db:
        cursor = await db.execute("SELECT * FROM enterprises WHERE id = ?", (enterprise_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Enterprise not found")
        await db.execute("DELETE FROM enterprises WHERE id = ?", (enterprise_id,))
        await db.commit()
        return {"message": "Enterprise deleted"}


@router.post("/enterprises/ai-analyze")
async def ai_analyze_enterprise(enterprise_info: str = ""):
    result = await ai_service.analyze_enterprise(enterprise_info)
    return result
