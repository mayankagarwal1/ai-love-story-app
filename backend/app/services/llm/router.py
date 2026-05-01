from app.services.llm.gemini import gemini_llm
from app.services.llm.groq import GroqLLM
from app.services.llm.fallback import fallback_llm
from app.core.config import settings

class SmartLLMRouter:
    """
    Routes requests to available LLMs with fallback:
    Gemini (free, 20/day) -> Groq (free, 1000/day) -> Fallback (unlimited)
    """
    
    def __init__(self):
        self.models = []
        
        # Always add Gemini if API key exists
        try:
            if settings.GEMINI_API_KEY:
                self.models.append(("gemini", gemini_llm))
                print("✓ Gemini LLM loaded (20 requests/day)")
        except:
            pass
        
        # Add Groq if API key exists
        try:
            if settings.GROQ_API_KEY:
                self.models.append(("groq", GroqLLM()))
                print("✓ Groq LLM loaded (1000 requests/day)")
        except:
            pass
        
        # Always add fallback as last resort
        self.models.append(("fallback", fallback_llm))
        print("✓ Fallback LLM ready (unlimited, no API key needed)")
        
        self.current_model_index = 0
        self.model_usage = {name: 0 for name, _ in self.models}
    
    def generate(self, prompt: str) -> str:
        """Try each model in sequence until one works"""
        
        for i in range(len(self.models)):
            idx = (self.current_model_index + i) % len(self.models)
            name, model = self.models[idx]
            
            try:
                print(f"🔄 Trying {name} for generation...")
                result = model.generate(prompt)
                self.model_usage[name] += 1
                self.current_model_index = idx
                print(f"✅ {name} succeeded (used {self.model_usage[name]} times)")
                return result
                
            except Exception as e:
                error_msg = str(e)[:100]
                print(f"❌ {name} failed: {error_msg}")
                continue
        
        # This should never happen since fallback always works
        return fallback_llm.generate(prompt)
    
    def get_stats(self) -> dict:
        """Get usage statistics for monitoring"""
        return {
            "model_usage": self.model_usage,
            "current_model": self.models[self.current_model_index][0]
        }

# Singleton instance
_llm_router = None

def get_llm(task: str = "default"):
    global _llm_router
    if _llm_router is None:
        _llm_router = SmartLLMRouter()
    return _llm_router