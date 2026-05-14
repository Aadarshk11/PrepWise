from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from app.ai_service import GeminiError, ai_status, generate_questions, score_answers, summarize_resume, test_gemini_connection
from app.database import database_status
from app.resume_parser import extract_skills, extract_text
from app.schemas import QuestionRequest, QuestionResponse, ResumeAnalysis, ScoreRequest, ScoreResponse

app = FastAPI(title="PrepWise AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "database": database_status(), "ai": ai_status()}


@app.get("/ai/test")
def ai_test():
    try:
        return {"status": "ok", "message": test_gemini_connection()}
    except GeminiError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


@app.post("/resume/analyze", response_model=ResumeAnalysis)
async def analyze_resume(file: UploadFile = File(...)):
    try:
        content = await file.read()
        resume_text = extract_text(file.filename or "resume", content)
        skills = extract_skills(resume_text)
        summary = summarize_resume(resume_text, skills)

        return ResumeAnalysis(
            file_name=file.filename or "resume",
            summary=summary,
            skills=skills,
            resume_text_preview=resume_text[:900],
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except GeminiError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(status_code=500, detail="Could not analyze the resume.") from error


@app.post("/interview/questions", response_model=QuestionResponse)
def questions(request: QuestionRequest):
    try:
        return QuestionResponse(
            questions=generate_questions(
                role=request.role,
                skills=request.skills,
                round_type=request.round_type,
            )
        )
    except GeminiError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


@app.post("/interview/score", response_model=ScoreResponse)
def score(request: ScoreRequest):
    try:
        result = score_answers(role=request.role, answers=request.answers)
        return ScoreResponse(**result)
    except GeminiError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
