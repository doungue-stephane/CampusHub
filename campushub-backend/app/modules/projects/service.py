from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.matching import rank_projects_for_student, rank_students_for_project, compute_match_score
from app.core.email import send_application_result
from app.modules.projects.models import Project, ProjectApplication, ProjectMember
from app.modules.projects.schemas import (
    ApplicationStatusUpdate,
    ProjectCreate,
    ProjectMatchResult,
    ProjectUpdate,
    StudentMatchResult,
)
from app.modules.skills.models import UserSkill
from app.modules.users.models import User


# ── CRUD Projets ──────────────────────────────────────────

async def create_project(
    data: ProjectCreate, supervisor_id: UUID, db: AsyncSession
) -> Project:
    project = Project(
        title=data.title,
        description=data.description,
        required_skills=[s.model_dump() for s in data.required_skills],
        team_size_target=data.team_size_target,
        duration_weeks=data.duration_weeks,
        supervisor_id=supervisor_id,
        type=data.type,
    )
    db.add(project)
    await db.flush()
    return project


async def list_projects(
    db: AsyncSession,
    status_filter: str | None = None,
    type_filter: str | None = None,
) -> list[Project]:
    query = select(Project).order_by(Project.created_at.desc())
    if status_filter:
        query = query.where(Project.status == status_filter)
    if type_filter:
        query = query.where(Project.type == type_filter)
    result = await db.execute(query)
    return list(result.scalars().all())


async def get_project_or_404(project_id: UUID, db: AsyncSession) -> Project:
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Projet introuvable",
        )
    return project


async def update_project(
    project_id: UUID, data: ProjectUpdate, user: User, db: AsyncSession
) -> Project:
    project = await get_project_or_404(project_id, db)

    if project.supervisor_id != user.id and user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seul le superviseur du projet peut le modifier",
        )

    for field, value in data.model_dump(exclude_none=True).items():
        if field == "required_skills":
            value = [s if isinstance(s, dict) else s.model_dump() for s in value]
        setattr(project, field, value)

    return project


async def delete_project(
    project_id: UUID, user: User, db: AsyncSession
) -> None:
    project = await get_project_or_404(project_id, db)
    if project.supervisor_id != user.id and user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seul le superviseur peut supprimer ce projet",
        )
    await db.delete(project)


# ── Matching ──────────────────────────────────────────────

async def _get_student_skills_payload(user_id: UUID, db: AsyncSession) -> list[dict]:
    result = await db.execute(
        select(UserSkill).where(UserSkill.user_id == user_id)
    )
    rows = result.scalars().all()
    return [{"skill_id": r.skill_id, "level": r.level} for r in rows]


async def get_matches_for_student(
    student_id: UUID, db: AsyncSession, top_k: int = 10
) -> list[ProjectMatchResult]:
    student_skills = await _get_student_skills_payload(student_id, db)
    student_result = await db.execute(select(User).where(User.id == student_id))
    student = student_result.scalar_one_or_none()
    student_text = (
        f"{student.specialty or ''} {student.bio or ''}".strip()
        if student else ""
    )

    result = await db.execute(
        select(Project).where(Project.status == "open")
    )
    projects = result.scalars().all()

    projects_payload = [
        {
            "project_id": p.id,
            "required_skills": p.required_skills or [],
            "title": p.title,
            "description": p.description,
            "text": f"{p.title} {p.description or ''}".strip(),
        }
        for p in projects
    ]

    ranked = rank_projects_for_student(
        student_skills,
        projects_payload,
        student_text=student_text,
        top_k=top_k,
    )

    project_map = {p.id: p for p in projects}
    return [
        ProjectMatchResult(
            project_id=project_map[item["project_id"]].id,
            title=project_map[item["project_id"]].title,
            description=project_map[item["project_id"]].description,
            score=item["score"],
            score_percent=int(item["score"] * 100),
        )
        for item in ranked
    ]


async def get_matches_for_project(
    project_id: UUID, db: AsyncSession, top_k: int = 20
) -> list[StudentMatchResult]:
    project = await get_project_or_404(project_id, db)
    required_skills = project.required_skills or []
    project_text = f"{project.title} {project.description or ''}".strip()

    result = await db.execute(
        select(User).where(User.is_active == True, User.role == "student")
    )
    students = result.scalars().all()

    students_payload = []
    for student in students:
        skills = await _get_student_skills_payload(student.id, db)
        students_payload.append({
            "user_id": student.id,
            "skills": skills,
            "text": f"{student.specialty or ''} {student.bio or ''}".strip(),
        })

    ranked = rank_students_for_project(
        required_skills,
        students_payload,
        project_text=project_text,
        top_k=top_k,
    )

    return [
        StudentMatchResult(
            user_id=item["user_id"],
            score=item["score"],
            score_percent=int(item["score"] * 100),
        )
        for item in ranked
    ]


# ── Candidatures ──────────────────────────────────────────

async def apply_to_project(
    project_id: UUID, student_id: UUID, db: AsyncSession
) -> ProjectApplication:
    project = await get_project_or_404(project_id, db)

    if project.status != "open":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ce projet n'accepte plus de candidatures",
        )

    existing = await db.execute(
        select(ProjectApplication).where(
            ProjectApplication.project_id == project_id,
            ProjectApplication.student_id == student_id,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Tu as déjà postulé à ce projet",
        )

    student_skills = await _get_student_skills_payload(student_id, db)
    score = compute_match_score(student_skills, project.required_skills or [])

    application = ProjectApplication(
        project_id=project_id,
        student_id=student_id,
        match_score=score,
    )
    db.add(application)
    await db.flush()
    return application


async def update_application_status(
    project_id: UUID,
    application_id: UUID,
    data: ApplicationStatusUpdate,
    user: User,
    db: AsyncSession,
) -> ProjectApplication:
    project = await get_project_or_404(project_id, db)

    if project.supervisor_id != user.id and user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seul le superviseur peut traiter les candidatures",
        )

    result = await db.execute(
        select(ProjectApplication).where(
            ProjectApplication.id == application_id,
            ProjectApplication.project_id == project_id,
        )
    )
    application = result.scalar_one_or_none()
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Candidature introuvable",
        )

    application.status = data.status

    # Si accepté → ajouter comme membre
    if data.status == "accepted":
        existing_member = await db.execute(
            select(ProjectMember).where(
                ProjectMember.project_id == project_id,
                ProjectMember.user_id == application.student_id,
            )
        )
        if not existing_member.scalar_one_or_none():
            db.add(ProjectMember(
                project_id=project_id,
                user_id=application.student_id,
                role="member",
            ))

    # Notification email au candidat
    student_result = await db.execute(
        select(User).where(User.id == application.student_id)
    )
    student = student_result.scalar_one_or_none()
    if student:
        try:
            await send_application_result(
                to_email=student.email,
                first_name=student.first_name or "",
                project_title=project.title,
                accepted=(data.status == "accepted"),
            )
        except Exception:
            pass

    return application


async def get_project_members(
    project_id: UUID, db: AsyncSession
) -> list[ProjectMember]:
    await get_project_or_404(project_id, db)
    result = await db.execute(
        select(ProjectMember).where(ProjectMember.project_id == project_id)
    )
    return list(result.scalars().all())
