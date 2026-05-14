import json
import os

import google.generativeai as genai


class GeminiError(Exception):
    pass


def ai_status() -> dict:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    return {
        "provider": "gemini",
        "key_loaded": bool(api_key),
        "model": os.getenv("GEMINI_MODEL", "gemini-2.5-flash-lite"),
    }


def _model():
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None

    genai.configure(api_key=api_key)
    return genai.GenerativeModel(os.getenv("GEMINI_MODEL", "gemini-2.5-flash-lite"))


def summarize_resume(resume_text: str, skills: list[str]) -> str:
    model = _model()
    if not model:
        raise GeminiError("Gemini API key is not loaded. Check backend/.env and restart the backend.")

    prompt = f"""
    Summarize this student resume in 4 short lines for interview preparation.
    Mention strengths, likely interview focus areas, and missing preparation areas.

    Skills found: {skills}
    Resume:
    {resume_text[:5000]}
    """
    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as error:
        print(f"Gemini summary failed: {error}")
        raise GeminiError(f"Gemini summary failed: {error}") from error


def generate_questions(role: str, skills: list[str], round_type: str) -> list[str]:
    model = _model()
    skill_text = ", ".join(skills) if skills else "basic programming and projects"

    if not model:
        raise GeminiError("Gemini API key is not loaded. Check backend/.env and restart the backend.")

    prompt = f"""
    Generate 6 {round_type} interview questions for a student applying for {role}.
    The student's skills are: {skill_text}.
    Keep the questions practical and suitable for an internship or entry-level role.
    Return only the questions, one per line.
    """
    try:
        response = model.generate_content(prompt)
        return [line.strip("- ").strip() for line in response.text.splitlines() if line.strip()]
    except Exception as error:
        print(f"Gemini questions failed: {error}")
        raise GeminiError(f"Gemini questions failed: {error}") from error


def score_answers(role: str, answers: list[str]) -> dict:
    model = _model()
    joined_answers = "\n".join(f"{index + 1}. {answer}" for index, answer in enumerate(answers))

    if not model:
        raise GeminiError("Gemini API key is not loaded. Check backend/.env and restart the backend.")

    prompt = f"""
    You are an interview coach. Score these mock interview answers for a {role} candidate.
    Return only valid JSON with these keys:
    score: number from 0 to 100
    feedback: short string
    strengths: array of strings
    improvements: array of strings

    Answers:
    {joined_answers}
    """
    try:
        response = model.generate_content(prompt)
    except Exception as error:
        print(f"Gemini scoring failed: {error}")
        raise GeminiError(f"Gemini scoring failed: {error}") from error

    try:
        cleaned_text = response.text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
        result = json.loads(cleaned_text)
        return {
            "score": int(result["score"]),
            "feedback": str(result["feedback"]),
            "strengths": [str(item) for item in result["strengths"]],
            "improvements": [str(item) for item in result["improvements"]],
        }
    except Exception as error:
        print(f"Gemini scoring parse failed: {error}")
        raise GeminiError(f"Gemini returned scoring text, but it was not valid JSON: {response.text}") from error


def test_gemini_connection() -> str:
    model = _model()
    if not model:
        raise GeminiError("Gemini API key is not loaded. Check backend/.env and restart the backend.")

    try:
        response = model.generate_content("Reply with exactly: Gemini connected")
        return response.text.strip()
    except Exception as error:
        print(f"Gemini test failed: {error}")
        raise GeminiError(f"Gemini test failed: {error}") from error
