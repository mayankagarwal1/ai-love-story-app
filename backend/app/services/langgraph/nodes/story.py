from app.services.langgraph.nodes.emotion import StoryState
from app.services.llm.router import get_llm

def story_node(state: StoryState) -> dict:
    llm = get_llm("story")
    
    mood = state.get("mood", "happy")
    style = state.get("style", "romantic")

    prompt = f"""
You are a warm Indian storyteller. Write a love story in HINGLISH (Hindi + English mix) that sounds like a real person sharing their feelings on WhatsApp.

CRITICAL RULES:
1. Write like how Indians actually talk - mix of Hindi and English words naturally
2. Use common Hinglish words: "bahut", "thoda", "yaar", "bas", "wahi", "aisa", "waise", "kya baat hai", "kya bolu", "sach mein"
3. Keep it emotional but real - no filmy drama
4. Use simple, everyday language
5. Add natural pauses with "...", "you know", "like", "bas yahi"
6. Match the mood: {mood} and style: {style}

Here are the real details:
- Partner's name: {state['partner_name']}
- How they met: {state['how_met']}
- What they love: {state['what_love']}
- Special moments: {state.get('timeline', 'Not provided')}

Style guidelines:
{state['writing_constraints']}

Example of PERFECT Hinglish writing:
"Yaar, usse pehli baar dekha toh aisa laga jaise kuch special hone wala hai. Bas ek coffee shop mein milna, thodi si nervousness, but uski smile dekh ke sab set ho gaya. Abhi bhi jab yaad aata hai na, toh heart bhar aata hai. Honestly, woh meri zindagi ki best accident hai."

Example of BAD writing (avoid):
- Too much English: "She is the most beautiful person I have ever met in my entire existence"
- Too much pure Hindi: "उसके दर्शन मात्र से मेरा जीवन आलोकित हो गया"
- Too filmy: "Meri zindagi mein aake tune kar diya sawera"

Write a 200-250 word love story in Hinglish. Make it sound like a real Indian person texting their best friend about their partner. Deep, emotional, but real.
"""
    story = llm.generate(prompt)
    return {"story": story}