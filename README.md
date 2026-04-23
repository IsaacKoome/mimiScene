# mimiScene: TikTok for Movies 🎬

mimiScene is an identity-first AI movie app that transforms your short clips into cinematic masterpieces using advanced AI models.

## ✨ Features
- **Identity-First Transformation:** Put yourself in the middle of the action using First Order Motion Model (FOMM).
- **GFPGAN Face Restoration:** High-definition face enhancement for crystal clear results.
- **Cinematic Post-Processing:** Automated color grading and letterboxing for that "Hollywood" look.
- **Persistent Job Tracking:** Robust background processing with SQLite-backed status tracking.
- **Social Feed:** Share and like scenes in a TikTok-style vertical feed.

## 🚀 Getting Started

### 1. Backend Setup (Python)
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
pip install gfpgan
```

### 2. Download AI Models & Templates
```bash
python backend/download_models.py
python backend/download_templates.py
python backend/download_enhancer.py
```

### 3. Start Backend
```bash
python backend/main.py
```
The API will be available at `http://localhost:8000`.

### 4. Frontend Setup (Next.js)
```bash
cd frontend
npm install
npm run dev
```
The app will be available at `http://localhost:3000`.

## 🛠 Tech Stack
- **Frontend:** Next.js, TailwindCSS, Lucide Icons, Axios.
- **Backend:** FastAPI, SQLAlchemy (SQLite), FFmpeg.
- **AI Models:** FOMM (Animation), GFPGAN (Enhancement), Face Alignment.

## 📜 Vision
Based on the "Crazy Idea" roadmap, mimiScene aims to democratize movie creation by allowing anyone to express their life as a movie character in 60 seconds or less.
