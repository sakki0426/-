import json
from datetime import date
import anthropic
from app.core.config import get_settings
from app.models.itinerary import TransportMode

settings = get_settings()


class ClaudeService:
    def __init__(self):
        self.client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
        self.model = settings.claude_model

    async def generate_itinerary(
        self,
        destination: str,
        places: list[str],
        start_date: date,
        end_date: date,
        daily_start_time: str,
        daily_end_time: str,
        budget: int | None,
        transport_mode: TransportMode,
    ) -> dict:
        num_days = (end_date - start_date).days + 1
        budget_text = f"予算: 合計 {budget:,}円" if budget else "予算: 指定なし"
        places_text = "、".join(places) if places else destination

        system_prompt = """あなたは旅行の専門家です。ユーザーの条件に基づいて、詳細で実用的な旅程を日本語でJSON形式で生成してください。
各スポットには必ず訪問時間、滞在時間、移動手段、費用の見積もりを含めてください。
営業時間や混雑状況を考慮して、現実的なスケジュールを作成してください。"""

        user_prompt = f"""以下の条件で旅程を生成してください：

目的地: {destination}
行きたい場所: {places_text}
期間: {start_date} 〜 {end_date}（{num_days}日間）
1日の行動時間: {daily_start_time} 〜 {daily_end_time}
{budget_text}
移動手段: {transport_mode.value}

以下のJSON形式で返してください：
{{
  "title": "旅程のタイトル",
  "days": [
    {{
      "day_number": 1,
      "date": "YYYY-MM-DD",
      "spots": [
        {{
          "order_index": 1,
          "name": "スポット名",
          "category": "tourism|restaurant|souvenir|accommodation|other",
          "address": "住所",
          "latitude": 35.0,
          "longitude": 135.0,
          "visit_duration_minutes": 60,
          "scheduled_time": "HH:MM",
          "estimated_cost": 1000,
          "notes": "補足情報"
        }}
      ]
    }}
  ]
}}"""

        message = self.client.messages.create(
            model=self.model,
            max_tokens=4096,
            system=system_prompt,
            messages=[{"role": "user", "content": user_prompt}],
        )

        content = message.content[0].text
        # JSONブロックを抽出
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()

        return json.loads(content)

    async def generate_recommendations(
        self,
        destination: str,
        category: str,
        preferences: list[str],
        budget: int | None,
    ) -> list[dict]:
        category_map = {
            "gourmet": "グルメ・レストラン",
            "tourism": "観光スポット",
            "souvenir": "お土産",
        }
        category_ja = category_map.get(category, category)
        prefs_text = "、".join(preferences) if preferences else "特になし"
        budget_text = f"{budget:,}円以内" if budget else "指定なし"

        system_prompt = "あなたは旅行の専門家です。観光地のおすすめ情報をJSON形式で返してください。"

        user_prompt = f"""{destination}の{category_ja}のおすすめを10件教えてください。

ユーザーの好み: {prefs_text}
予算: {budget_text}

以下のJSON形式で返してください：
[
  {{
    "name": "名前",
    "description": "説明（100文字程度）",
    "category": "{category}",
    "estimated_cost": 1000,
    "address": "住所",
    "latitude": 35.0,
    "longitude": 135.0,
    "rating": 4.5,
    "tags": ["タグ1", "タグ2"],
    "reason": "おすすめの理由"
  }}
]"""

        message = self.client.messages.create(
            model=self.model,
            max_tokens=2048,
            system=system_prompt,
            messages=[{"role": "user", "content": user_prompt}],
        )

        content = message.content[0].text
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()

        return json.loads(content)
