import httpx
import json
from typing import Optional
from config import settings


class AIService:
    def __init__(self):
        self.providers = {
            "openai": {
                "api_key": settings.OPENAI_API_KEY,
                "base_url": settings.OPENAI_BASE_URL,
                "model": settings.OPENAI_MODEL,
            },
            "kimi": {
                "api_key": settings.KIMI_API_KEY,
                "base_url": settings.KIMI_BASE_URL,
                "model": settings.KIMI_MODEL,
            },
            "deepseek": {
                "api_key": settings.DEEPSEEK_API_KEY,
                "base_url": settings.DEEPSEEK_BASE_URL,
                "model": settings.DEEPSEEK_MODEL,
            },
        }

    async def chat(
        self,
        messages: list[dict],
        provider: str = "openai",
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 2000,
    ) -> str:
        p = self.providers.get(provider, self.providers["openai"])
        api_key = p["api_key"]
        if not api_key:
            return "Error: API key not configured. Please set the API key in .env"

        actual_model = model or p["model"]
        base_url = p["base_url"]

        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": actual_model,
                    "messages": messages,
                    "temperature": temperature,
                    "max_tokens": max_tokens,
                },
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    async def build_persona(self, product_info: str, target_audience: str) -> dict:
        prompt = f"""请根据以下产品信息和目标受众，构建一个虚拟人设档案。

产品信息：
{product_info}

目标受众：
{target_audience}

请以JSON格式返回，包含以下字段：
- name: 人设名称
- category: 人设类别
- description: 人设描述（200字以内）
- tags: 标签列表（3-5个）
- personality: 性格特点
- speaking_style: 说话风格
"""
        messages = [{"role": "user", "content": prompt}]
        result = await self.chat(messages)
        # Try to parse as JSON
        try:
            # Extract JSON from response
            start = result.find("{")
            end = result.rfind("}") + 1
            if start != -1 and end != 0:
                return json.loads(result[start:end])
        except json.JSONDecodeError:
            pass
        return {"raw": result}

    async def extract_product_highlights(self, product_description: str) -> list[str]:
        prompt = f"""请从以下产品描述中提取3-5个核心卖点。

产品描述：
{product_description}

请以JSON数组格式返回，例如：["卖点1", "卖点2", "卖点3"]
"""
        messages = [{"role": "user", "content": prompt}]
        result = await self.chat(messages)
        try:
            start = result.find("[")
            end = result.rfind("]") + 1
            if start != -1 and end != 0:
                return json.loads(result[start:end])
        except json.JSONDecodeError:
            pass
        return [s.strip() for s in result.split("\n") if s.strip()]

    async def generate_copywriting(
        self, topic: str, style: str = "friendly", length: str = "medium"
    ) -> str:
        length_guide = {
            "short": "50-100字",
            "medium": "200-300字",
            "long": "500-800字",
        }
        prompt = f"""请根据以下主题，生成一段{length_guide.get(length, 'medium')}的文案，风格：{style}。

主题：{topic}

要求：
- 吸引眼球的开头
- 简洁有力的内容
- 有感染力的结尾
"""
        messages = [{"role": "user", "content": prompt}]
        return await self.chat(messages)

    async def check_prohibited_words(self, text: str) -> dict:
        prompt = f"""请检测以下文案中是否包含违禁词或敏感词（如：最、第一、绝对、保证、治愈等广告法禁用词）。

文案：
{text}

请以JSON格式返回：
- has_prohibited: 是否有违禁词（boolean）
- prohibited_words: 违禁词列表
- suggestions: 修改建议
"""
        messages = [{"role": "user", "content": prompt}]
        result = await self.chat(messages)
        try:
            start = result.find("{")
            end = result.rfind("}") + 1
            if start != -1 and end != 0:
                return json.loads(result[start:end])
        except json.JSONDecodeError:
            pass
        return {"has_prohibited": False, "raw": result}

    async def analyze_enterprise(self, enterprise_info: str) -> dict:
        prompt = f"""请分析以下企业信息，给出定位建议。

企业信息：
{enterprise_info}

请以JSON格式返回：
- industry_analysis: 行业分析
- target_market_suggestion: 目标市场建议
- market_position: 市场定位建议
- competitive_advantages: 竞争优势
- risks: 潜在风险
"""
        messages = [{"role": "user", "content": prompt}]
        result = await self.chat(messages)
        try:
            start = result.find("{")
            end = result.rfind("}") + 1
            if start != -1 and end != 0:
                return json.loads(result[start:end])
        except json.JSONDecodeError:
            pass
        return {"raw": result}

    async def generate_video_script(
        self, topic: str, duration: int = 60, style: str = "吸引人"
    ) -> str:
        prompt = f"""请为以下主题生成一个{duration}秒的短视频脚本。

主题：{topic}
风格：{style}

请包含：
- 开头（钩子）
- 正文（核心内容）
- 结尾（引导互动）

格式清晰，方便直接使用。
"""
        messages = [{"role": "user", "content": prompt}]
        return await self.chat(messages)

    async def generate_topic_ideas(
        self, niche: str, count: int = 10, platform: str = "抖音"
    ) -> list[dict]:
        prompt = f"""请为{niche}领域生成{count}个{platform}短视频选题。

请以JSON数组格式返回，每个选题包含：
- title: 选题标题
- hook: 开头钩子
- key_points: 关键要点（2-3个）
- call_to_action: 行动号召
"""
        messages = [{"role": "user", "content": prompt}]
        result = await self.chat(messages)
        try:
            start = result.find("[")
            end = result.rfind("]") + 1
            if start != -1 and end != 0:
                return json.loads(result[start:end])
        except json.JSONDecodeError:
            pass
        return [{"raw": result}]

    async def general_chat(self, user_message: str, context: str = "") -> str:
        prompt = context + f"\n\n用户：{user_message}" if context else user_message
        messages = [{"role": "user", "content": prompt}]
        return await self.chat(messages)


ai_service = AIService()
