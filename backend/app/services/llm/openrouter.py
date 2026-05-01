import requests
from app.core.config import settings

class OpenRouterLLM:
    def __init__(self):
        self.api_key = settings.OPENROUTER_API_KEY
        self.base_url = "https://openrouter.ai/api/v1/chat/completions"
    
    def generate(self, prompt: str) -> str:
        try:
            response = requests.post(
                url=self.base_url,
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "mistralai/mistral-7b-instruct:free",  # Free tier
                    "messages": [{"role": "user", "content": prompt}],
                    "max_tokens": 500,
                    "temperature": 0.7
                },
                timeout=30
            )
            result = response.json()
            if "choices" in result:
                return result["choices"][0]["message"]["content"].strip()
            raise Exception(f"OpenRouter error: {result}")
        except Exception as e:
            raise Exception(f"OpenRouter API error: {str(e)}")