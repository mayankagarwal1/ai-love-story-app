from app.services.langgraph.nodes.emotion import StoryState

STYLE_INSTRUCTIONS = {
    "romantic": "Write in Hinglish with warmth and genuine emotions. Use words like 'dil', 'feel', 'yaar', 'bas'. Keep it deep but real.",
    "cinematic": "Write like a real Indian movie scene but in Hinglish. Add thoda drama but not too much. Feel natural.",
    "poetic": "Write soft and beautiful in Hinglish. Use simple but meaningful words. Like 'aankhein', 'baatein', 'yaadein'.",
    "humorous": "Write with light humor in Hinglish. Add 'yaar', 'arre', 'arey yaar' type words. Keep it fun but still emotional.",
}

MOOD_INSTRUCTIONS = {
    "happy": "Keep the tone joyful and warm in Hinglish. Make it feel like someone sharing happy news with a friend.",
    "nostalgic": "Write like someone remembering beautiful old memories in Hinglish. Soft, gentle, emotional.",
    "passionate": "Write with genuine depth in Hinglish. Strong feelings but real ones, not filmy.",
    "dreamy": "Write softly in Hinglish, like thinking about someone special on a quiet evening.",
}

HINGLISH_RULES = """
HINGLISH RULES (very important):
- Use common Hinglish words: "bahut", "thoda", "yaar", "bas", "wahi", "aisa", "waise", "kya baat hai", "kya bolu", "sach mein", "pata hai", "feel", "seriously", "honestly"
- NO pure Hindi sentences like "मेरा हृदय प्रफुल्लित है"
- NO pure English fancy words like "ethereal", "profound", "quintessential"
- Mix languages naturally like actual WhatsApp conversations
- Use simple, everyday vocabulary
- Add natural pauses: "...", "you know", "like", "bas yahi"
- Keep sentences short and conversational
"""

def style_node(state: StoryState) -> dict:
    style = state.get("style", "romantic")
    mood = state.get("mood", "happy")
    tone = state.get("tone", "deeply romantic")

    style_text = STYLE_INSTRUCTIONS.get(style, STYLE_INSTRUCTIONS["romantic"])
    mood_text = MOOD_INSTRUCTIONS.get(mood, MOOD_INSTRUCTIONS["happy"])

    writing_constraints = f"{style_text} {mood_text} The emotional tone should be {tone} in Hinglish. {HINGLISH_RULES}"

    return {"writing_constraints": writing_constraints}