import os
from groq import Groq
from app.core.config import settings

class GroqLLM:
    def __init__(self):
        self.client = Groq(api_key=settings.GROQ_API_KEY)
    
    def generate(self, prompt: str) -> str:
        try:
            completion = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",  # Free tier, 1000 requests/day
                messages=[
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=500,
            )
            return completion.choices[0].message.content.strip()
        except Exception as e:
            raise Exception(f"Groq API error: {str(e)}")