from app.services.langgraph.nodes.emotion import StoryState
from app.services.llm.router import get_llm

def formatter_node(state: StoryState) -> dict:
    llm = get_llm("format")
    story = state["story"]
    partner_name = state["partner_name"]
    mood = state.get("mood", "happy")

    # Short version for Instagram - Hinglish punchy
    short_prompt = f"""
Take this love story and make a SHORT Hinglish version for Instagram Stories (max 50 words).

RULES:
- Write like a real person posting on Instagram
- Mix Hindi and English naturally
- Keep it emotional but short
- Add 1-2 common Hinglish words
- Make it feel like a genuine caption

Original story:
{story}

Write only the short Hinglish version:
"""
    short_story = llm.generate(short_prompt)

    # Caption - WhatsApp-style Hinglish
    caption_prompt = f"""
Write a natural Instagram caption for {partner_name} in Hinglish that sounds real.

RULES:
- Keep it under 2 lines (max 100 characters including spaces)
- Use 1 emoji max
- Mix Hindi and English like WhatsApp chats
- End with "Create yours at lovestory.ai"

Examples of GOOD Hinglish captions:
- "Bas yahi hai mera happy place {partner_name} 💕 Create yours at lovestory.ai"
- "Kya bolu, feeling hi alag hai 🥰 Create yours at lovestory.ai"
- "Sach mein, best decision tha 💫 Create yours at lovestory.ai"

Write only the caption (2 lines max):
"""
    caption = llm.generate(caption_prompt)

    return {
        "short_story": short_story,
        "caption": caption,
    }