from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import uuid
import os

from app.db.session import get_db
from app.db.models import Story
from app.services.langgraph.graph import story_pipeline
from app.services.image.generator import generate_story_image
from app.services.llm.router import get_llm

router = APIRouter()

class StoryRequest(BaseModel):
    partner_name: str
    how_met: str
    what_love: str
    timeline: Optional[str] = ""
    style: Optional[str] = "romantic"
    mood: Optional[str] = "happy"

class SuggestRequest(BaseModel):
    field: str
    partial_text: str
    context: Optional[dict] = {}  # Add context for better suggestions

@router.post("/generate")
def generate_story(request: StoryRequest, db: Session = Depends(get_db)):
    try:
        # Run LangGraph pipeline
        result = story_pipeline.invoke({
            "partner_name": request.partner_name,
            "how_met": request.how_met,
            "what_love": request.what_love,
            "timeline": request.timeline or "",
            "style": request.style,
            "mood": request.mood,
            "tone": None,
            "writing_constraints": None,
            "story": None,
            "short_story": None,
            "caption": None,
        })

        story_text = result["story"]
        short_story = result["short_story"]
        caption = result["caption"]

        # Generate watermarked image - returns ONLY filename
        image_filename = generate_story_image(short_story, request.partner_name, is_paid=False)
        
        # Construct the full path for database storage
        image_full_path = os.path.join("generated_images", image_filename)

        # Save to DB
        story_id = str(uuid.uuid4())
        db_story = Story(
            id=story_id,
            partner_name=request.partner_name,
            how_met=request.how_met,
            what_love=request.what_love,
            timeline=request.timeline,
            style=request.style,
            mood=request.mood,
            story_text=story_text,
            short_story=short_story,
            caption=caption,
            image_path=image_full_path,
            is_paid=False,
        )
        db.add(db_story)
        db.commit()

        return {
            "story_id": story_id,
            "story": story_text,
            "short_story": short_story,
            "caption": caption,
            "image_url": f"/images/{image_filename}",
            "is_watermarked": True,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/suggest")
def suggest_text(request: SuggestRequest):
    """Enhanced suggest endpoint that writes in Hinglish"""
    llm = get_llm()
    
    style_context = request.context.get('style', 'romantic') if request.context else 'romantic'
    mood_context = request.context.get('mood', 'happy') if request.context else 'happy'
    
    prompts = {
        "how_met": f"""
A person is writing in Hinglish about how they met their partner. They wrote:
"{request.partial_text}"

Make this sound more natural and real like a WhatsApp message. Rules:
1. Add common Hinglish words (yaar, bas, thoda, sach mein, pata hai)
2. Keep grammar simple like how we text
3. Mix Hindi and English naturally
4. Make it emotional but not filmy
5. Match {mood_context} mood and {style_context} style

Write ONLY the improved Hinglish version (2-3 sentences):
""",
        "what_love": f"""
Someone is writing in Hinglish about what they love about their partner. They wrote:
"{request.partial_text}"

Make it sound real and heartfelt like a genuine conversation. Rules:
1. Use natural Hinglish (like "bahut accha lagta hai", "woh jo feel hai na")
2. Keep it simple and deep
3. Add real emotions, not filmy dialogue
4. Match {mood_context} mood

Write ONLY the improved Hinglish version (2-3 sentences that feel real):
""",
        "timeline": f"""
A couple is writing about their special moments in Hinglish. They wrote:
"{request.partial_text}"

Make it flow naturally like remembering good times. Rules:
1. Use common Hinglish (pata hai, yaar, woh time, seriously)
2. Keep it conversational
3. Add emotional touch naturally
4. Match {mood_context} mood

Write ONLY the improved Hinglish version (2-3 sentences):
""",
    }

    prompt = prompts.get(request.field, f"""
A person wrote in Hinglish: "{request.partial_text}"

Make this sound more natural and emotional like a real WhatsApp message. Mix Hindi and English. Keep it simple but deep.
Write ONLY the improved version (2-3 sentences):
""")

    try:
        suggestion = llm.generate(prompt)
        suggestion = suggestion.strip()
        if suggestion.startswith('"') and suggestion.endswith('"'):
            suggestion = suggestion[1:-1]
        suggestion = suggestion.replace("Improved version:", "").strip()
        
        if not suggestion or len(suggestion) < 5:
            return {"suggestion": "Bas yahi hai, love story build ho rahi hai slowly slowly..."}
            
        return {"suggestion": suggestion}
        
    except Exception as e:
        print(f"Suggest error: {e}")
        fallbacks = {
            "how_met": "Bas aise hi milna tha, jaise hona tha. Kya bolu, woh moment kuch special tha.",
            "what_love": "Woh jo feel hota hai na unke saath, woh kisi aur mein nahi milta. Simple hai, but deep hai.",
            "timeline": "Har moment special hai, but kuch moments toh aise hai jo dil mein reh jaate hamesha."
        }
        return {"suggestion": fallbacks.get(request.field, "Kya bolu, feelings toh describe karna mushkil hai.")}

@router.get("/story/{story_id}")
def get_story(story_id: str, db: Session = Depends(get_db)):
    story = db.query(Story).filter(Story.id == story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")

    # Get the filename for the appropriate image
    if story.is_paid and story.clean_image_path:
        # Extract filename from clean_image_path
        import os
        filename = os.path.basename(story.clean_image_path)
        image_url = f"/images/{filename}"
    else:
        # Extract filename from image_path
        import os
        filename = os.path.basename(story.image_path) if story.image_path else None
        image_url = f"/images/{filename}" if filename else None

    return {
        "story_id": story.id,
        "story": story.story_text,
        "short_story": story.short_story,
        "caption": story.caption,
        "image_url": image_url,
        "is_watermarked": not story.is_paid,
    }