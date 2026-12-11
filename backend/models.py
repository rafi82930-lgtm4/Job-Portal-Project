from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)  # Demo only; hash passwords in real apps.
    role = Column(String(20), default="seeker", nullable=False)

class Job(Base):
    __tablename__ = "jobs"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    company = Column(String(150), nullable=False)
    location = Column(String(120), nullable=False)
    job_type = Column(String(50), default="Full-time")
    salary = Column(String(80), default="Not disclosed")
    description = Column(Text, nullable=False)
    employer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Application(Base):
    __tablename__ = "applications"
    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False)
    applicant_name = Column(String(100), nullable=False)
    applicant_email = Column(String(150), nullable=False)
    resume_link = Column(String(500), default="")
    status = Column(String(30), default="Applied")
    applied_at = Column(DateTime(timezone=True), server_default=func.now())
