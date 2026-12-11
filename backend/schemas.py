from pydantic import BaseModel, ConfigDict, Field
from typing import Optional

class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str
    password: str = Field(min_length=4)
    role: str = "seeker"

class UserLogin(BaseModel):
    email: str
    password: str

class JobCreate(BaseModel):
    title: str
    company: str
    location: str
    job_type: str = "Full-time"
    salary: str = "Not disclosed"
    description: str

class JobOut(JobCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)

class ApplicationCreate(BaseModel):
    applicant_name: str
    applicant_email: str
    resume_link: Optional[str] = ""

class ApplicationOut(BaseModel):
    id: int
    job_id: int
    applicant_name: str
    applicant_email: str
    resume_link: str
    status: str
    model_config = ConfigDict(from_attributes=True)
