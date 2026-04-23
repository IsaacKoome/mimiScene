from fastapi import FastAPI, UploadFile, File, BackgroundTasks, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import uuid
import os
import datetime
from processor import processor
from database import SessionLocal, Movie, Job, engine

app = FastAPI(title="mimiScene API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
PROCESSED_DIR = "processed"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(PROCESSED_DIR, exist_ok=True)

app.mount("/outputs", StaticFiles(directory=PROCESSED_DIR), name="outputs")

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
async def root():
    return {"message": "Welcome to mimiScene API", "status": "healthy"}

@app.get("/api/feed")
async def get_feed(db: Session = Depends(get_db)):
    # Refresh hot scores before returning
    movies = db.query(Movie).all()
    for m in movies:
        m.hot_score = m.calculate_hot_score()
    db.commit()
    
    # Return sorted by hot_score
    return db.query(Movie).order_by(Movie.hot_score.desc()).all()

@app.post("/api/like/{movie_id}")
async def like_movie(movie_id: str, db: Session = Depends(get_db)):
    movie = db.query(Movie).filter(Movie.id == movie_id).first()
    if movie:
        movie.likes += 1
        db.commit()
        return {"likes": movie.likes}
    return {"error": "Movie not found"}

@app.post("/api/upload")
async def upload_video(
    background_tasks: BackgroundTasks,
    template_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    job_id = str(uuid.uuid4())
    file_path = os.path.join(UPLOAD_DIR, f"{job_id}_{file.filename}")
    
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    # Create Job record
    new_job = Job(id=job_id, status="processing", progress=10)
    db.add(new_job)
    db.commit()
    
    background_tasks.add_task(run_pipeline, job_id, file_path, template_id)
    
    return {"job_id": job_id, "status": "processing"}

@app.get("/api/status/{job_id}")
async def get_status(job_id: str, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if job:
        return {
            "id": job.id,
            "status": job.status,
            "progress": job.progress,
            "result_url": job.result_url,
            "error": job.error
        }
    return {"error": "Job not found"}

def update_job(job_id: str, status: str = None, progress: int = None, result_url: str = None, error: str = None):
    db = SessionLocal()
    try:
        job = db.query(Job).filter(Job.id == job_id).first()
        if job:
            if status: job.status = status
            if progress is not None: job.progress = progress
            if result_url: job.result_url = result_url
            if error: job.error = error
            db.commit()
    finally:
        db.close()

def run_pipeline(job_id: str, file_path: str, template_id: str):
    db = SessionLocal()
    try:
        update_job(job_id, progress=25)
        output_path = os.path.join(PROCESSED_DIR, f"{job_id}_result.mp4")
        
        result = processor.process_pipeline(file_path, template_id, output_path)
        
        if "error" in result:
            update_job(job_id, status="failed", error=result["error"])
        else:
            filename = f"{job_id}_result.mp4"
            url = f"http://localhost:8000/outputs/{filename}"
            
            # Save to database
            new_movie = Movie(
                id=job_id,
                title=f"Scene with {template_id.replace('_', ' ')}",
                author="Anonymous",
                template_id=template_id,
                result_url=url,
                created_at=datetime.datetime.utcnow()
            )
            db.add(new_movie)
            
            update_job(job_id, status="completed", progress=100, result_url=url)
            db.commit()
            
    except Exception as e:
        update_job(job_id, status="failed", error=str(e))
    finally:
        db.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
