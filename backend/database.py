from sqlalchemy import create_engine, Column, String, Integer, DateTime, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import datetime

SQLALCHEMY_DATABASE_URL = "sqlite:///./mimiscene.db"

engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Movie(Base):
    __tablename__ = "movies"

    id = Column(String, primary_key=True, index=True)
    title = Column(String)
    author = Column(String)
    template_id = Column(String)
    result_url = Column(String)
    likes = Column(Integer, default=0)
    views = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    hot_score = Column(Float, default=0.0)

    def calculate_hot_score(self):
        # Simple Hot Score: (Likes + Views/10) / (Hours since creation + 2)^1.5
        hours_since = (datetime.datetime.utcnow() - self.created_at).total_seconds() / 3600
        score = (self.likes + (self.views / 10)) / (hours_since + 2)**1.5
        return score

class Job(Base):
    __tablename__ = "jobs"
    id = Column(String, primary_key=True, index=True)
    status = Column(String)  # processing, completed, failed
    progress = Column(Integer, default=0)
    result_url = Column(String, nullable=True)
    error = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

Base.metadata.create_all(bind=engine)
