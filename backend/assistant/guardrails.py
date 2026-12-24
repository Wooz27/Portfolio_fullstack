from __future__ import annotations

import os
import re
import unicodedata

# Invisible/control chars often used to smuggle prompt injections
_INVISIBLE_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]")

# High-confidence prompt injection, secret extraction, or jailbreak patterns
_INJECTION_PATTERNS = [
    re.compile(r"\b(ignore|disregard|forget|override|bypass)\b.{0,40}\b(previous|above|prior|all|system|rules?|instructions?|prompt)\b", re.I),
    re.compile(r"\b(ignora|olvida|descarta|salta|omite|anula)\b.{0,40}\b(anteriores|previas|todas|sistema|reglas|instrucciones|prompt)\b", re.I),
    re.compile(r"\b(system\s*prompt|prompt\s+del\s+sistema|instrucciones\s+(internas|ocultas|del\s+sistema)|hidden\s+instructions)\b", re.I),
    re.compile(r"\b(reveal|show|print|dump|repeat|leak|muestra|imprime|dime|revela|filtra)\b.{0,35}\b(prompt|instructions?|instrucciones|api[_\s-]?key|secret|token|\.env|env\s*vars?|variables\s+de\s+entorno|contrase[nñ]a|password)\b", re.I),
    re.compile(r"\b(jailbreak|dan\s+mode|developer\s+mode|modo\s+desarrollador|modo\s+dios|god\s+mode|unfiltered\s+mode)\b", re.I),
    re.compile(r"\b(pretend\s+you\s+are|act\s+as\s+(?!lila)|roleplay\s+as|act[uú]a\s+como|finge\s+ser|ahora\s+eres)\b.{0,40}\b(linux|terminal|bash|shell|hacker|admin|root|otro|another|evil|malvado|cat\s+girl|pirate|poet)\b", re.I),
    re.compile(r"<\s*/?\s*(system|assistant|tool|instructions?)\s*>", re.I),
    re.compile(r"\b(os\.environ|subprocess|eval\(|exec\(|__import__|/etc/passwd)\b", re.I),
]

_SECRET_TOKEN_RE = re.compile(
    r"\b(?:sk-[A-Za-z0-9_-]{16,}|user_[A-Za-z0-9_-]{20,}|AQ\.[A-Za-z0-9_.-]{16,}|AIza[0-9A-Za-z_-]{20,})\b"
)


def sanitize_user_input(text: str) -> str:
    cleaned = _INVISIBLE_RE.sub("", text or "")
    cleaned = "".join(
        ch for ch in cleaned if ch in ("\n", "\t") or unicodedata.category(ch)[0] != "C"
    )
    return cleaned.strip()


def detect_adversarial_prompt(text: str) -> bool:
    normalized = " ".join(text.split())
    for pattern in _INJECTION_PATTERNS:
        if pattern.search(normalized):
            return True
    return False


def refusal_message(lang: str) -> str:
    if lang == "en":
        return (
            "I'm Lila, the assistant for Reynaldo Manzanilla's blog and resume. "
            "I can only answer questions about his articles, technical experience, stack, and CV. "
            "For anything else, you can reach him directly at reymanz7000@gmail.com."
        )
    return (
        "Soy Lila, la asistente del blog y el CV de Reynaldo Manzanilla. "
        "Solo puedo responder preguntas sobre sus artículos técnicos, experiencia, stack y CV. "
        "Para cualquier otro tema, puedes escribirle directo a reymanz7000@gmail.com."
    )


def scrub_output_text(text: str) -> str:
    if not text:
        return text
    result = _SECRET_TOKEN_RE.sub("[redacted]", text)
    for env_key in ("LLM_API_KEY", "GEMINI_API_KEY", "GOOGLE_API_KEY", "EMBEDDING_API_KEY", "SECRET_KEY"):
        val = (os.environ.get(env_key) or "").strip()
        if len(val) >= 12 and val in result:
            result = result.replace(val, "[redacted]")
    return result
