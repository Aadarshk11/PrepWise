from io import BytesIO
from pathlib import Path
import re

from docx import Document
from PyPDF2 import PdfReader


SKILL_PATTERNS = {
    "Python": r"\bpython\b",
    "Java": r"\bjava\b",
    "JavaScript": r"\bjavascript\b|\bjs\b",
    "TypeScript": r"\btypescript\b|\bts\b",
    "React": r"\breact\b|\breactjs\b|\breact\.js\b",
    "Next.js": r"\bnext\.js\b|\bnextjs\b",
    "Node.js": r"\bnode\.js\b|\bnodejs\b",
    "FastAPI": r"\bfastapi\b",
    "Django": r"\bdjango\b",
    "Flask": r"\bflask\b",
    "SQL": r"\bsql\b",
    "PostgreSQL": r"\bpostgresql\b|\bpostgres\b",
    "MongoDB": r"\bmongodb\b|\bmongo\b",
    "HTML": r"\bhtml\b",
    "CSS": r"\bcss\b",
    "Tailwind": r"\btailwind\b",
    "Material UI": r"\bmaterial ui\b|\bmui\b",
    "Git": r"\bgit\b|\bgithub\b",
    "Docker": r"\bdocker\b",
    "AWS": r"\baws\b",
    "Linux": r"\blinux\b",
    "Machine Learning": r"\bmachine learning\b|\bml\b",
    "Data Analysis": r"\bdata analysis\b",
    "Pandas": r"\bpandas\b",
    "NumPy": r"\bnumpy\b",
}


def extract_text(file_name: str, content: bytes) -> str:
    extension = Path(file_name).suffix.lower()

    if extension == ".pdf":
        return _extract_pdf_text(content)
    if extension == ".docx":
        return _extract_docx_text(content)

    raise ValueError("Only PDF and DOCX files are supported.")


def extract_skills(text: str) -> list[str]:
    lower_text = text.lower()
    found = set()

    for skill, pattern in SKILL_PATTERNS.items():
        if re.search(pattern, lower_text):
            found.add(skill)

    return sorted(found)


def _extract_pdf_text(content: bytes) -> str:
    reader = PdfReader(BytesIO(content))
    pages = []

    for page in reader.pages:
        pages.append(page.extract_text() or "")

    return "\n".join(pages).strip()


def _extract_docx_text(content: bytes) -> str:
    document = Document(BytesIO(content))
    paragraphs = [paragraph.text for paragraph in document.paragraphs]
    return "\n".join(paragraphs).strip()
