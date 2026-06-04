from pathlib import Path

from fastapi_mail import FastMail, MessageSchema, MessageType, ConnectionConfig
from jinja2 import Environment, FileSystemLoader

from app.core.config import settings

# ── Configuration SMTP ────────────────────────────────────
conf = ConnectionConfig(
    MAIL_USERNAME=settings.MAIL_USERNAME,
    MAIL_PASSWORD=settings.MAIL_PASSWORD,
    MAIL_FROM=settings.MAIL_FROM,
    MAIL_FROM_NAME=settings.MAIL_FROM_NAME,
    MAIL_PORT=settings.MAIL_PORT,
    MAIL_SERVER=settings.MAIL_SERVER,
    MAIL_STARTTLS=settings.MAIL_STARTTLS,
    MAIL_SSL_TLS=settings.MAIL_SSL_TLS,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True,
)

fm = FastMail(conf)

# ── Templates Jinja2 ──────────────────────────────────────
TEMPLATES_DIR = Path(__file__).parent.parent / "templates" / "email"
jinja_env = Environment(loader=FileSystemLoader(str(TEMPLATES_DIR)))


def _render(template_name: str, context: dict) -> str:
    template = jinja_env.get_template(template_name)
    return template.render(**context)


# ── Fonctions d'envoi ─────────────────────────────────────

async def send_welcome_email(to_email: str, first_name: str) -> None:
    html = _render("welcome.html", {"first_name": first_name})
    message = MessageSchema(
        subject="Bienvenue sur CampusHub IA 🎓",
        recipients=[to_email],
        body=html,
        subtype=MessageType.html,
    )
    await fm.send_message(message)


async def send_session_reminder(
    to_email: str,
    first_name: str,
    session_date: str,
    mentor_name: str,
) -> None:
    html = _render("mentoring_session.html", {
        "first_name": first_name,
        "session_date": session_date,
        "mentor_name": mentor_name,
    })
    message = MessageSchema(
        subject="Rappel : Session de mentorat 📅",
        recipients=[to_email],
        body=html,
        subtype=MessageType.html,
    )
    await fm.send_message(message)


async def send_event_confirmation(
    to_email: str,
    first_name: str,
    event_title: str,
    event_date: str,
    event_location: str,
    is_waitlist: bool = False,
) -> None:
    subject = (
        f"Liste d'attente : {event_title}"
        if is_waitlist
        else f"Inscription confirmée : {event_title} ✅"
    )
    html = _render("event_registration.html", {
        "first_name": first_name,
        "event_title": event_title,
        "event_date": event_date,
        "event_location": event_location,
        "is_waitlist": is_waitlist,
    })
    message = MessageSchema(
        subject=subject,
        recipients=[to_email],
        body=html,
        subtype=MessageType.html,
    )
    await fm.send_message(message)


async def send_application_result(
    to_email: str,
    first_name: str,
    project_title: str,
    accepted: bool,
) -> None:
    subject = (
        f"🎉 Candidature acceptée — {project_title}"
        if accepted
        else f"Candidature — {project_title}"
    )
    html = _render("application_accepted.html", {
        "first_name": first_name,
        "project_title": project_title,
        "accepted": accepted,
    })
    message = MessageSchema(
        subject=subject,
        recipients=[to_email],
        body=html,
        subtype=MessageType.html,
    )
    await fm.send_message(message)
