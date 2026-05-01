from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
import razorpay
import hmac
import hashlib
import os

from app.db.session import get_db
from app.db.models import Story, Payment
from app.core.config import settings
from app.services.image.generator import generate_story_image

router = APIRouter()

PLANS = {
    "per_story": {"amount": 19900, "currency": "INR", "label": "Single Story"},
    "monthly": {"amount": 39900, "currency": "INR", "label": "Monthly Unlimited"},
}

class CreateOrderRequest(BaseModel):
    story_id: str
    plan: str = "per_story"

class VerifyPaymentRequest(BaseModel):
    story_id: str
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str

@router.post("/create-order")
def create_order(request: CreateOrderRequest, db: Session = Depends(get_db)):
    story = db.query(Story).filter(Story.id == request.story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")

    plan = PLANS.get(request.plan, PLANS["per_story"])

    client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))

    order = client.order.create({
        "amount": plan["amount"],
        "currency": plan["currency"],
        "notes": {
            "story_id": request.story_id,
            "plan": request.plan,
        }
    })

    payment = Payment(
        story_id=request.story_id,
        razorpay_order_id=order["id"],
        amount=plan["amount"],
        currency=plan["currency"],
        status="pending",
    )
    db.add(payment)
    db.commit()

    return {
        "order_id": order["id"],
        "amount": plan["amount"],
        "currency": plan["currency"],
        "key": settings.RAZORPAY_KEY_ID,
    }

@router.post("/verify")
def verify_payment(request: VerifyPaymentRequest, db: Session = Depends(get_db)):
    # Verify signature
    body = f"{request.razorpay_order_id}|{request.razorpay_payment_id}"
    expected_signature = hmac.new(
        settings.RAZORPAY_KEY_SECRET.encode("utf-8"),
        body.encode("utf-8"),
        hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, request.razorpay_signature):
        raise HTTPException(status_code=400, detail="Invalid payment signature")

    story = db.query(Story).filter(Story.id == request.story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")

    # Generate clean image (no watermark) - returns ONLY filename
    clean_filename = generate_story_image(story.short_story, story.partner_name, is_paid=True)
    clean_full_path = os.path.join("generated_images", clean_filename)

    # Update story
    story.is_paid = True
    story.clean_image_path = clean_full_path

    # Update payment record
    payment = db.query(Payment).filter(
        Payment.razorpay_order_id == request.razorpay_order_id
    ).first()
    if payment:
        payment.status = "paid"
        payment.razorpay_payment_id = request.razorpay_payment_id

    db.commit()

    return {
        "success": True,
        "image_url": f"/images/{clean_filename}",  # FIXED: Correct URL path
    }