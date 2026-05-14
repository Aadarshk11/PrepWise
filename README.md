# PrepWise AI

A simple AI interview copilot for students. Upload a PDF or DOCX resume, extract skills, generate HR and technical interview questions, practice a mock interview, and get basic feedback.

This is intentionally kept beginner-friendly so it is easy to understand, demo, and discuss in interviews.

## Features

- Resume upload for PDF and DOCX files
- Resume text extraction with Python libraries
- Skill extraction from resume text
- AI resume summary using Gemini API when configured
- HR and technical interview question generation
- Chat-style mock interview flow
- Interview scoring and feedback
- Optional PostgreSQL connection for future persistence

## Tech Stack

- Frontend: Next.js, React, Material UI
- Backend: FastAPI, Python
- AI: Gemini API
- Database: PostgreSQL-ready structure
- Resume parsing: PyPDF2, python-docx

## Project Structure

```text
prepwise-ai/
  backend/
    app/
      main.py
      ai_service.py
      resume_parser.py
      database.py
      schemas.py
    requirements.txt
    .env.example
  frontend/
    app/
      layout.tsx
      page.tsx
      theme.ts
    package.json
    .env.local.example
```

## Setup

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Add your Gemini key in `backend/.env`:

```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-2.5-flash-lite
```

The backend still works without a Gemini key by returning sample learning-friendly responses.

### 2. Frontend

```bash
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

Open:

```text
http://localhost:3000
```

## API Endpoints

- `GET /health`
- `POST /resume/analyze`
- `POST /interview/questions`
- `POST /interview/score`



## Good Demo Flow

1. Upload your resume.
2. Show extracted skills and AI summary.
3. Generate interview questions.
4. Answer a few questions in the mock interview box.
5. Click score interview and show feedback.
