from sqlalchemy import Column, String, Boolean, DateTime, Integer, Text
from sqlalchemy.sql import func
import uuid
from app.db.session import Base

def generate_uuid():
    return str(uuid.uuid4())

class Story(Base):
    __tablename__ = "stories"

    id = Column(String, primary_key=True, default=generate_uuid)
    partner_name = Column(String, nullable=False)
    how_met = Column(Text, nullable=False)
    what_love = Column(Text, nullable=False)
    timeline = Column(Text, nullable=True)
    style = Column(String, default="romantic")
    mood = Column(String, default="happy")
    story_text = Column(Text, nullable=True)
    short_story = Column(Text, nullable=True)
    caption = Column(Text, nullable=True)
    image_path = Column(String, nullable=True)
    clean_image_path = Column(String, nullable=True)
    is_paid = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())

class Payment(Base):
    __tablename__ = "payments"

    id = Column(String, primary_key=True, default=generate_uuid)
    story_id = Column(String, nullable=False)
    razorpay_order_id = Column(String, nullable=True)
    razorpay_payment_id = Column(String, nullable=True)
    amount = Column(Integer, nullable=False)
    currency = Column(String, default="INR")
    status = Column(String, default="pending")
    created_at = Column(DateTime, server_default=func.now())