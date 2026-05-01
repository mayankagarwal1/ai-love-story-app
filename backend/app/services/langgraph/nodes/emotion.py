from typing import TypedDict, Optional

class StoryState(TypedDict):
    partner_name: str
    how_met: str
    what_love: str
    timeline: str
    style: str
    mood: str
    tone: Optional[str]
    writing_constraints: Optional[str]
    story: Optional[str]
    short_story: Optional[str]
    caption: Optional[str]

def emotion_node(state: StoryState) -> dict:
    text = f"{state['how_met']} {state['what_love']}"
    text_lower = text.lower()

    # Detect emotional tone from Hinglish/English text
    if any(word in text_lower for word in ["mushkil", "hard", "distance", "miss", "cry", "apart", "difficult", "fight", "ladai"]):
        tone = "thoda emotional and bittersweet - real feelings"
    elif any(word in text_lower for word in ["laugh", "funny", "joke", "silly", "mazaak", "hasna"]):
        tone = "warm and playful - light hearted but meaningful"
    elif any(word in text_lower for word in ["dream", "destiny", "universe", "stars", "kismat"]):
        tone = "dreamy and poetic - soft but deep"
    elif any(word in text_lower for word in ["milna", "pehli baar", "coffee", "date", "meeting"]):
        tone = "warm and nostalgic - beautiful memories"
    else:
        tone = "genuinely romantic - real feelings, not filmy"

    return {"tone": tone}