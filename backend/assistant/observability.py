from __future__ import annotations

import logging
import os
import threading
from contextlib import contextmanager
from typing import Iterator

logger = logging.getLogger(__name__)

_lock = threading.Lock()
_initialized = False
_enabled = False
_tracer = None


def _normalize_http_endpoint(raw: str) -> str:
    url = raw.strip().rstrip("/")
    if not url:
        return ""
    if not url.endswith("/v1/traces"):
        url = f"{url}/v1/traces"
    return url


def ensure_phoenix_tracing() -> bool:
    """Initialize Arize Phoenix OpenTelemetry tracing once if PHOENIX_COLLECTOR_ENDPOINT is set."""
    global _initialized, _enabled, _tracer
    if _initialized:
        return _enabled

    with _lock:
        if _initialized:
            return _enabled

        endpoint = _normalize_http_endpoint(
            os.environ.get("PHOENIX_COLLECTOR_ENDPOINT", "")
        )
        if not endpoint:
            _initialized = True
            _enabled = False
            return False

        project_name = (
            os.environ.get("PHOENIX_PROJECT_NAME", "portfolio-lila").strip()
            or "portfolio-lila"
        )
        api_key = (os.environ.get("PHOENIX_API_KEY") or "").strip() or None

        try:
            from openinference.instrumentation.langchain import LangChainInstrumentor
            from opentelemetry import trace
            from phoenix.otel import register

            tracer_provider = register(
                project_name=project_name,
                endpoint=endpoint,
                api_key=api_key,
                protocol="http/protobuf",
                batch=True,
                verbose=False,
            )
            LangChainInstrumentor().instrument(tracer_provider=tracer_provider)
            _tracer = trace.get_tracer("portfolio.assistant.lila")
            _enabled = True
            logger.info(
                "Arize Phoenix tracing enabled (project=%s, endpoint=%s).",
                project_name,
                endpoint,
            )
        except Exception as exc:
            logger.warning("Arize Phoenix tracing disabled due to init error: %s", exc)
            _enabled = False
        finally:
            _initialized = True

        return _enabled


@contextmanager
def trace_assistant_turn(
    *,
    session_id: str,
    lang: str,
    current_slug: str | None = None,
) -> Iterator[None]:
    """Attach session_id, language, and page context to all LangChain/LangGraph spans."""
    if not ensure_phoenix_tracing():
        yield
        return

    try:
        from openinference.instrumentation import using_attributes

        tags = ["lila", f"lang:{lang}"]
        metadata = {"lang": lang}
        if current_slug:
            tags.append(f"post:{current_slug}")
            metadata["current_slug"] = current_slug

        with using_attributes(
            session_id=session_id,
            metadata=metadata,
            tags=tags,
        ):
            yield
    except Exception as exc:
        logger.debug("Skipping OpenInference context attributes: %s", exc)
        yield


def record_guardrail_event(
    *,
    session_id: str,
    lang: str,
    question: str,
    answer: str,
    current_slug: str | None = None,
) -> None:
    """Emit a lightweight span when Lila's guardrail blocks an adversarial prompt."""
    if not ensure_phoenix_tracing() or _tracer is None:
        return

    try:
        from openinference.semconv.trace import OpenInferenceSpanKindValues, SpanAttributes

        with _tracer.start_as_current_span("lila.guardrail_blocked") as span:
            span.set_attribute(
                SpanAttributes.OPENINFERENCE_SPAN_KIND,
                OpenInferenceSpanKindValues.GUARDRAIL.value,
            )
            span.set_attribute(SpanAttributes.SESSION_ID, session_id)
            span.set_attribute(SpanAttributes.INPUT_VALUE, question)
            span.set_attribute(SpanAttributes.OUTPUT_VALUE, answer)
            span.set_attribute("lila.lang", lang)
            span.set_attribute("lila.blocked", True)
            if current_slug:
                span.set_attribute("lila.current_slug", current_slug)
    except Exception as exc:
        logger.debug("Could not record guardrail span: %s", exc)
