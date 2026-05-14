from pydantic import BaseModel


class ResumeAnalysis(BaseModel):
    file_name: str
    summary: str
    skills: list[str]
    resume_text_preview: str


class QuestionRequest(BaseModel):
    role: str = "Software Developer Intern"
    skills: list[str] = []
    round_type: str = "technical"


class QuestionResponse(BaseModel):
    questions: list[str]


class ScoreRequest(BaseModel):
    role: str = "Software Developer Intern"
    answers: list[str]


class ScoreResponse(BaseModel):
    score: int
    feedback: str
    strengths: list[str]
    improvements: list[str]
