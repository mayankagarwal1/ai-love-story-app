class FallbackLLM:
    """Fallback with natural Hinglish templates"""
    
    def generate(self, prompt: str) -> str:
        prompt_lower = prompt.lower()
        
        if "love story" in prompt_lower and "200-250 words" in prompt_lower:
            return self._generate_fallback_story(prompt)
        
        if "short version" in prompt_lower or "instagram stories" in prompt_lower:
            return self._generate_fallback_short_story(prompt)
        
        if "instagram caption" in prompt_lower:
            return self._generate_fallback_caption(prompt)
        
        if "improve and complete" in prompt_lower or "enhance" in prompt_lower:
            return self._generate_fallback_enhancement(prompt)
        
        return "Kya bolu, love story hai toh kuch hai. But words nahi hai describe karne ko."
    
    def _generate_fallback_story(self, prompt: str) -> str:
        """Generate natural Hinglish story"""
        partner_name = "unhe"
        if "Partner's name:" in prompt:
            lines = prompt.split('\n')
            for line in lines:
                if "Partner's name:" in line:
                    partner_name = line.split("Partner's name:")[-1].strip()
                    break
        
        return f"""Yaar, {partner_name} se milna kuch planned nahi tha. Bas ho gaya. Aise normal din mein, normal jagah par. But pata hai? Woh din ab tak yaad hai jaise kal ki baat ho.

Kya bolu unke baare mein? Woh jo feel hai na unke saath, woh kisi aur mein nahi milta. Thoda silly hai, thoda serious hai, bas perfect hai. Sach mein.

Haan, thode mushkil waqt bhi aaye. But {partner_name} ne kabhi feel nahi hone diya ki hum akelay hain. Woh hai bas, aur woh kaafi hai.

Love story koi film thodi hai. Usme highs hai, lows hai, normal days hai. But {partner_name} ke saath, har normal day bhi special lagta hai. Kya bolu, yehi toh asli love story hai."""
    
    def _generate_fallback_short_story(self, prompt: str) -> str:
        """Short Hinglish version"""
        return "Bas kuch moments hai, jo dil mein reh jaate hamesha. Yehi hamari love story hai. ❤️"
    
    def _generate_fallback_caption(self, prompt: str) -> str:
        """Natural Hinglish Instagram caption"""
        return "Ye dil ka connection hai kuch aisa ❤️ Create yours at lovestory.ai"
    
    def _generate_fallback_enhancement(self, prompt: str) -> str:
        """Hinglish enhancement"""
        original_text = ""
        if "What they wrote:" in prompt:
            parts = prompt.split("What they wrote:")
            if len(parts) > 1:
                original_text = parts[1].split('"')[1] if '"' in parts[1] else parts[1].split('\n')[0]
        
        if original_text and len(original_text) > 5:
            if len(original_text) < 50:
                return f"{original_text} Sach mein, woh moment kuch alag tha dil ke liye."
            else:
                return original_text
        
        return "Pata hai, feelings actually express karna mushkil hai. But woh jo hai na, woh special hai."

fallback_llm = FallbackLLM()