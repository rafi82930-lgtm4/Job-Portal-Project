from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import Base, engine, get_db
from models import User, Job, Application
from schemas import UserCreate, UserLogin, JobCreate, JobOut, ApplicationCreate, ApplicationOut

Base.metadata.create_all(bind=engine)
app = FastAPI(title="JobConnect API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Welcome to JobConnect API"}

@app.post("/api/register")
def register(data: UserCreate, db: Session = Depends(get_db)):
    if data.role not in ("seeker", "employer"):
        raise HTTPException(status_code=400, detail="Role must be seeker or employer")
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=409, detail="Email already registered")
    user = User(**data.model_dump())
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role}

@app.post("/api/login")
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email, User.password == data.password).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role}

@app.get("/api/jobs", response_model=list[JobOut])
def list_jobs(search: str = "", location: str = "", db: Session = Depends(get_db)):
    query = db.query(Job)
    if search:
        query = query.filter(Job.title.ilike(f"%{search}%") | Job.company.ilike(f"%{search}%"))
    if location:
        query = query.filter(Job.location.ilike(f"%{location}%"))
    return query.order_by(Job.id.desc()).all()

@app.post("/api/jobs", response_model=JobOut)
def create_job(data: JobCreate, db: Session = Depends(get_db)):
    job = Job(**data.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    return job

@app.delete("/api/jobs/{job_id}")
def delete_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    db.delete(job)
    db.commit()
    return {"message": "Job deleted"}

@app.post("/api/jobs/{job_id}/apply", response_model=ApplicationOut)
def apply_job(job_id: int, data: ApplicationCreate, db: Session = Depends(get_db)):
    if not db.query(Job).filter(Job.id == job_id).first():
        raise HTTPException(status_code=404, detail="Job not found")
    application = Application(job_id=job_id, **data.model_dump())
    db.add(application)
    db.commit()
    db.refresh(application)
    return application

@app.get("/api/applications", response_model=list[ApplicationOut])
def list_applications(db: Session = Depends(get_db)):
    return db.query(Application).order_by(Application.id.desc()).all()
