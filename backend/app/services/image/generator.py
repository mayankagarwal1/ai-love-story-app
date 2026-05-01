import asyncio
import os
import uuid
from playwright.async_api import async_playwright

IMAGE_DIR = "generated_images"
os.makedirs(IMAGE_DIR, exist_ok=True)

def get_html(story_text: str, partner_name: str, is_paid: bool) -> str:
    watermark = "" if is_paid else """
        <div style="
            position: absolute; bottom: 50px; left: 0; right: 0;
            text-align: center; font-size: 26px;
            color: rgba(255,255,255,0.35); font-style: italic;
            letter-spacing: 2px;
        ">lovestory.ai</div>
    """

    return f"""
    <!DOCTYPE html>
    <html>
    <head>
    <meta charset="UTF-8">
    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        body {{
            width: 1080px;
            height: 1920px;
            background: linear-gradient(160deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-family: Georgia, 'Times New Roman', serif;
            color: white;
            position: relative;
            overflow: hidden;
        }}
        .glow {{
            position: absolute;
            width: 600px; height: 600px;
            background: radial-gradient(circle, rgba(255,100,150,0.15) 0%, transparent 70%);
            top: 200px; left: 240px;
            border-radius: 50%;
        }}
        .brand {{
            position: absolute; top: 60px;
            font-size: 32px; color: rgba(255,255,255,0.5);
            letter-spacing: 4px; text-transform: uppercase;
            font-family: Arial, sans-serif; font-weight: 300;
        }}
        .hearts {{ font-size: 72px; margin-bottom: 50px; }}
        .name {{
            font-size: 44px; color: #FFD700;
            letter-spacing: 3px; margin-bottom: 40px;
            font-style: italic;
        }}
        .divider {{
            width: 200px; height: 1px;
            background: linear-gradient(to right, transparent, #FFD700, transparent);
            margin-bottom: 60px;
        }}
        .story {{
            font-size: 36px; line-height: 1.9;
            text-align: center; color: #f0e6ff;
            max-width: 880px; padding: 0 60px;
        }}
        .bottom-brand {{
            position: absolute; bottom: 100px;
            font-size: 28px; color: rgba(255,255,255,0.6);
            font-family: Arial, sans-serif;
            letter-spacing: 2px;
        }}
    </style>
    </head>
    <body>
        <div class="glow"></div>
        <div class="brand">✦ Love Story ✦</div>
        <div class="hearts">💕</div>
        <div class="name">{partner_name}</div>
        <div class="divider"></div>
        <div class="story">{story_text}</div>
        <div class="bottom-brand">lovestory.ai</div>
        {watermark}
    </body>
    </html>
    """

async def generate_image_async(story_text: str, partner_name: str, is_paid: bool = False) -> str:
    """Generate image and return just the filename"""
    filename = f"{uuid.uuid4()}.png"
    filepath = os.path.join(IMAGE_DIR, filename)
    html = get_html(story_text, partner_name, is_paid)

    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1080, "height": 1920})
        await page.set_content(html, wait_until="networkidle")
        await page.screenshot(path=filepath)
        await browser.close()

    return filename  # Return ONLY filename, not full path

def generate_story_image(story_text: str, partner_name: str, is_paid: bool = False) -> str:
    """Generate image and return ONLY the filename"""
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            import nest_asyncio
            nest_asyncio.apply()
            return loop.run_until_complete(generate_image_async(story_text, partner_name, is_paid))
        else:
            return loop.run_until_complete(generate_image_async(story_text, partner_name, is_paid))
    except RuntimeError:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        return loop.run_until_complete(generate_image_async(story_text, partner_name, is_paid))