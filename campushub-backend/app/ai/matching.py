"""
Moteur de matching TalentMatch — Phase 2

Score hybride :
- Embeddings sémantiques Sentence-BERT : 40%
- Similarité cosinus sur compétences    : 40%
- Couverture des compétences requises   : 20%
"""

import math
import hashlib

import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity as sklearn_cosine

# ── Modèle Sentence-BERT ──────────────────────────────────
_MODEL_NAME = "paraphrase-multilingual-MiniLM-L12-v2"
_model: SentenceTransformer | None = None


def get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        _model = SentenceTransformer(_MODEL_NAME)
    return _model


# ── Cache embeddings ──────────────────────────────────────
_embedding_cache: dict[str, np.ndarray] = {}


def _get_text_embedding(text: str) -> np.ndarray:
    key = hashlib.md5(text.encode()).hexdigest()
    if key not in _embedding_cache:
        model = get_model()
        _embedding_cache[key] = model.encode(text, normalize_embeddings=True)
    return _embedding_cache[key]


def clear_embedding_cache() -> None:
    _embedding_cache.clear()


# ── Poids par niveau ──────────────────────────────────────
LEVEL_WEIGHTS: dict[str, float] = {
    "beginner":     0.25,
    "intermediate": 0.50,
    "advanced":     0.75,
    "expert":       1.00,
}


# ── Vecteurs de compétences ───────────────────────────────

def build_student_vector(user_skills: list[dict]) -> dict[str, float]:
    return {
        str(s["skill_id"]): LEVEL_WEIGHTS.get(s["level"], 0.0)
        for s in user_skills
    }


def build_project_vector(required_skills: list[dict]) -> dict[str, float]:
    vec = {}
    for s in required_skills:
        level_score = LEVEL_WEIGHTS.get(s.get("level", "beginner"), 0.25)
        importance = float(s.get("weight", 1.0))
        vec[str(s["skill_id"])] = level_score * importance
    return vec


def _sparse_cosine(vec_a: dict[str, float], vec_b: dict[str, float]) -> float:
    dot = sum(vec_a.get(k, 0.0) * vec_b.get(k, 0.0) for k in vec_b)
    norm_a = math.sqrt(sum(v ** 2 for v in vec_a.values()))
    norm_b = math.sqrt(sum(v ** 2 for v in vec_b.values()))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def _coverage_score(
    student_skills: list[dict],
    required_skills: list[dict],
) -> float:
    if not required_skills:
        return 0.0
    required_ids = {str(s["skill_id"]) for s in required_skills}
    student_ids = {str(s["skill_id"]) for s in student_skills}
    return len(required_ids & student_ids) / len(required_ids)


# ── Score hybride ─────────────────────────────────────────

def compute_match_score(
    student_skills: list[dict],
    required_skills: list[dict],
    student_text: str = "",
    project_text: str = "",
) -> float:
    """
    Score hybride entre un étudiant et un projet/mentor.

    Avec textes     : sémantique 40% + compétences 40% + couverture 20%
    Sans textes     : compétences 60% + couverture 40%
    """
    if not required_skills:
        return 0.0

    has_text = bool(student_text.strip() and project_text.strip())

    # Score sémantique
    semantic_score = 0.0
    if has_text:
        emb_a = _get_text_embedding(student_text)
        emb_b = _get_text_embedding(project_text)
        semantic_score = float(sklearn_cosine([emb_a], [emb_b])[0][0])
        semantic_score = max(0.0, semantic_score)

    # Score compétences
    student_vec = build_student_vector(student_skills)
    project_vec = build_project_vector(required_skills)
    skill_score = _sparse_cosine(student_vec, project_vec)

    # Couverture
    coverage = _coverage_score(student_skills, required_skills)

    # Score final
    if has_text:
        final = (semantic_score * 0.40) + (skill_score * 0.40) + (coverage * 0.20)
    else:
        final = (skill_score * 0.60) + (coverage * 0.40)

    return round(min(final, 1.0), 4)


# ── Ranking ───────────────────────────────────────────────

def rank_students_for_project(
    required_skills: list[dict],
    students: list[dict],
    project_text: str = "",
    top_k: int = 20,
) -> list[dict]:
    scored = []
    for student in students:
        score = compute_match_score(
            student_skills=student["skills"],
            required_skills=required_skills,
            student_text=student.get("text", ""),
            project_text=project_text,
        )
        scored.append({"user_id": student["user_id"], "score": score})
    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:top_k]


def rank_projects_for_student(
    student_skills: list[dict],
    projects: list[dict],
    student_text: str = "",
    top_k: int = 10,
) -> list[dict]:
    scored = []
    for project in projects:
        score = compute_match_score(
            student_skills=student_skills,
            required_skills=project["required_skills"] or [],
            student_text=student_text,
            project_text=project.get("text", ""),
        )
        scored.append({"project_id": project["project_id"], "score": score})
    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:top_k]
