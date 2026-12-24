from __future__ import annotations

import json
import logging
import math
import os
import re
import threading
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from django.conf import settings
from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_openai import OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader

logger = logging.getLogger(__name__)


def _rag_dir() -> Path:
    explicit = os.environ.get("RAG_DATA_DIR", "").strip()
    if explicit:
        return Path(explicit)
    sqlite_path = os.environ.get("SQLITE_PATH", "").strip()
    if sqlite_path:
        return Path(sqlite_path).parent / "rag"
    return Path(settings.BASE_DIR) / "data" / "rag"


RAG_DIR = _rag_dir()
CHUNKS_PATH = RAG_DIR / "chunks.json"
INDEX_PATH = RAG_DIR / "index.json"
MANIFEST_PATH = RAG_DIR / "manifest.json"

_lock = threading.RLock()
_debounce_timer: threading.Timer | None = None
_cached_store: InMemoryVectorStore | None = None
_cached_chunks: list[dict[str, Any]] | None = None
_cached_manifest: dict[str, Any] | None = None


def _strip_accents(value: str) -> str:
    return "".join(
        ch
        for ch in unicodedata.normalize("NFKD", value)
        if not unicodedata.combining(ch)
    )


def _tokenize(text: str) -> list[str]:
    clean = _strip_accents(text.lower())
    return [tok for tok in re.findall(r"[a-z0-9_+#.-]{2,}", clean)]


def _get_embedding_client() -> tuple[Embeddings | None, str]:
    gemini_key = (
        os.environ.get("GEMINI_API_KEY")
        or os.environ.get("GOOGLE_API_KEY")
        or ""
    ).strip()
    if gemini_key:
        from langchain_google_genai import GoogleGenerativeAIEmbeddings

        model = (os.environ.get("GEMINI_EMBEDDING_MODEL") or "gemini-embedding-001").strip()
        dim_raw = (os.environ.get("GEMINI_EMBEDDING_DIM") or "768").strip()
        kwargs: dict[str, Any] = {
            "model": model,
            "google_api_key": gemini_key,
        }
        if dim_raw.isdigit():
            kwargs["output_dimensionality"] = int(dim_raw)
        return GoogleGenerativeAIEmbeddings(**kwargs), f"gemini:{model}"

    model = (os.environ.get("EMBEDDING_MODEL") or "").strip()
    api_key = (os.environ.get("EMBEDDING_API_KEY") or "").strip()
    base_url = (os.environ.get("EMBEDDING_BASE_URL") or "").strip()
    if model and (api_key or base_url):
        kwargs = {
            "model": model,
            "api_key": api_key or "local",
        }
        if base_url:
            kwargs["base_url"] = base_url
        return OpenAIEmbeddings(**kwargs), f"openai:{model}"

    return None, "none"


def _extract_pdf_text(path: Path) -> str:
    reader = PdfReader(str(path))
    pages = []
    for page in reader.pages:
        text = (page.extract_text() or "").strip()
        if text:
            pages.append(text)
    return "\n\n".join(pages)


def _cv_directory() -> Path:
    explicit = os.environ.get("RAG_CV_DIR", "").strip()
    if explicit:
        return Path(explicit)
    return Path(settings.BASE_DIR).parent / "frontend" / "public" / "cv"


def _collect_documents() -> tuple[list[Document], int, int]:
    from blog.models import Post
    from .models import KnowledgeDocument

    docs: list[Document] = []
    blogs_count = 0
    cv_count = 0

    posts = (
        Post.objects.filter(draft=False)
        .prefetch_related("tags", "stack", "code_fragments")
        .order_by("-created_at")
    )
    for post in posts:
        blogs_count += 1
        tags = ", ".join(t.name for t in post.tags.all())
        stack = ", ".join(s.name for s in post.stack.all())
        fragments = [
            f"### {frag.title}\n```\n{frag.code}\n```"
            for frag in post.code_fragments.all()
        ]
        parts = [
            f"# {post.title}",
            f"Resumen: {post.summary}" if post.summary else "",
            f"Etiquetas: {tags}" if tags else "",
            f"Stack: {stack}" if stack else "",
            post.content or "",
        ]
        if post.title_en or post.summary_en or post.content_en:
            parts.extend(
                [
                    "--- English version ---",
                    f"# {post.title_en}" if post.title_en else "",
                    f"Summary: {post.summary_en}" if post.summary_en else "",
                    post.content_en or "",
                ]
            )
        if fragments:
            parts.append("\n".join(fragments))

        body = "\n\n".join(p.strip() for p in parts if p and p.strip())
        if not body:
            continue
        docs.append(
            Document(
                page_content=body,
                metadata={
                    "source_type": "blog",
                    "slug": post.slug,
                    "title": post.title,
                    "title_en": post.title_en or post.title,
                    "date": post.created_at.date().isoformat(),
                },
            )
        )

    cv_dir = _cv_directory()
    if cv_dir.exists():
        for pdf_path in sorted(cv_dir.glob("*.pdf")):
            try:
                text = _extract_pdf_text(pdf_path)
            except Exception as exc:
                logger.warning("Could not read CV PDF %s: %s", pdf_path, exc)
                continue
            if not text:
                continue
            cv_count += 1
            lang = "en" if "-en" in pdf_path.stem.lower() else "es"
            docs.append(
                Document(
                    page_content=f"# CV Reynaldo Manzanilla ({lang.upper()})\n\n{text}",
                    metadata={
                        "source_type": "cv",
                        "slug": pdf_path.name,
                        "title": (
                            "CV Reynaldo Manzanilla (EN)"
                            if lang == "en"
                            else "CV Reynaldo Manzanilla (ES)"
                        ),
                        "title_en": (
                            "Reynaldo Manzanilla Resume (EN)"
                            if lang == "en"
                            else "Reynaldo Manzanilla Resume (ES)"
                        ),
                        "lang": lang,
                        "url": f"/cv/{pdf_path.name}",
                    },
                )
            )

    for kdoc in KnowledgeDocument.objects.filter(active=True):
        text = (kdoc.content or "").strip()
        if not text and kdoc.file:
            try:
                file_path = Path(kdoc.file.path)
                if file_path.suffix.lower() == ".pdf":
                    text = _extract_pdf_text(file_path)
                else:
                    text = file_path.read_text(encoding="utf-8", errors="ignore").strip()
            except Exception as exc:
                logger.warning("Could not read KnowledgeDocument %s: %s", kdoc.pk, exc)
                continue
        if not text:
            continue
        cv_count += 1
        docs.append(
            Document(
                page_content=f"# {kdoc.title}\n\n{text}",
                metadata={
                    "source_type": kdoc.kind,
                    "slug": f"doc-{kdoc.pk}",
                    "title": kdoc.title,
                    "title_en": kdoc.title,
                    "lang": kdoc.language or "es",
                },
            )
        )

    return docs, blogs_count, cv_count


def sync_knowledge_base() -> dict[str, Any]:
    global _cached_store, _cached_chunks, _cached_manifest

    with _lock:
        RAG_DIR.mkdir(parents=True, exist_ok=True)
        raw_docs, blogs_count, cv_count = _collect_documents()

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=900,
            chunk_overlap=150,
            separators=["\n## ", "\n### ", "\n\n", "\n", ". ", " "],
        )
        chunks = splitter.split_documents(raw_docs) if raw_docs else []

        serialized_chunks = [
            {"content": doc.page_content, "metadata": doc.metadata}
            for doc in chunks
        ]
        CHUNKS_PATH.write_text(
            json.dumps(serialized_chunks, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        _cached_chunks = serialized_chunks

        retrieval_mode = "keyword"
        embedding_provider = "none"
        vector_store: InMemoryVectorStore | None = None
        embeddings, provider_label = _get_embedding_client()
        if embeddings is not None and chunks:
            try:
                vector_store = InMemoryVectorStore(embedding=embeddings)
                vector_store.add_documents(chunks)
                vector_store.dump(str(INDEX_PATH))
                retrieval_mode = "embeddings"
                embedding_provider = provider_label
            except Exception as exc:
                logger.warning(
                    "Embedding sync failed (%s); keeping keyword RAG fallback.",
                    exc,
                )
                vector_store = None
                if INDEX_PATH.exists():
                    INDEX_PATH.unlink(missing_ok=True)
        elif INDEX_PATH.exists():
            INDEX_PATH.unlink(missing_ok=True)

        _cached_store = vector_store
        manifest = {
            "synced_at": datetime.now(timezone.utc).isoformat(),
            "chunks": len(chunks),
            "blogs_indexed": blogs_count,
            "cv_indexed": cv_count,
            "retrieval_mode": retrieval_mode,
            "embedding_provider": embedding_provider,
        }
        MANIFEST_PATH.write_text(
            json.dumps(manifest, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        _cached_manifest = manifest
        logger.info("RAG synced: %s", manifest)
        return manifest


def schedule_sync(delay_seconds: float = 1.2) -> None:
    """Debounce re-indexing in a background thread so Admin saves stay instant."""
    global _debounce_timer

    def _run():
        try:
            sync_knowledge_base()
        except Exception:
            logger.exception("Background RAG sync failed.")

    with _lock:
        if _debounce_timer is not None:
            _debounce_timer.cancel()
        _debounce_timer = threading.Timer(delay_seconds, _run)
        _debounce_timer.daemon = True
        _debounce_timer.start()


def get_manifest() -> dict[str, Any]:
    global _cached_manifest
    with _lock:
        if _cached_manifest is not None:
            return _cached_manifest
        if MANIFEST_PATH.exists():
            try:
                _cached_manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
                return _cached_manifest
            except Exception:
                pass
        return sync_knowledge_base()


def _ensure_loaded() -> tuple[InMemoryVectorStore | None, list[dict[str, Any]]]:
    global _cached_store, _cached_chunks

    with _lock:
        if _cached_chunks is None:
            if CHUNKS_PATH.exists():
                try:
                    _cached_chunks = json.loads(CHUNKS_PATH.read_text(encoding="utf-8"))
                except Exception:
                    _cached_chunks = None
            if _cached_chunks is None:
                sync_knowledge_base()

        if _cached_store is None and INDEX_PATH.exists():
            embeddings, _ = _get_embedding_client()
            if embeddings is not None:
                try:
                    _cached_store = InMemoryVectorStore.load(
                        str(INDEX_PATH), embedding=embeddings
                    )
                except Exception as exc:
                    logger.warning("Could not load vector index (%s); using keyword fallback.", exc)
                    _cached_store = None

        return _cached_store, _cached_chunks or []


def _keyword_search(
    chunks: list[dict[str, Any]],
    query: str,
    k: int,
    current_slug: str | None = None,
) -> list[Document]:
    if not chunks:
        return []
    q_tokens = _tokenize(query)
    if not q_tokens:
        ordered = sorted(
            chunks,
            key=lambda item: (
                0 if current_slug and item["metadata"].get("slug") == current_slug else 1
            ),
        )
        return [
            Document(page_content=c["content"], metadata=c["metadata"])
            for c in ordered[:k]
        ]

    doc_tokens = [_tokenize(c["content"]) for c in chunks]
    n_docs = len(chunks)
    df: dict[str, int] = {}
    for toks in doc_tokens:
        for tok in set(toks):
            df[tok] = df.get(tok, 0) + 1

    scored: list[tuple[float, dict[str, Any]]] = []
    for chunk, toks in zip(chunks, doc_tokens):
        if not toks:
            continue
        tf_map: dict[str, int] = {}
        for tok in toks:
            tf_map[tok] = tf_map.get(tok, 0) + 1
        score = 0.0
        for q in q_tokens:
            tf = tf_map.get(q, 0)
            if tf > 0:
                idf = math.log((n_docs + 1) / (df.get(q, 0) + 1)) + 1.0
                score += (1.0 + math.log(tf)) * idf
        if current_slug and chunk["metadata"].get("slug") == current_slug:
            score += 2.5
        scored.append((score, chunk))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    top = [chunk for score, chunk in scored[:k] if score > 0]
    if not top:
        top = [chunk for _, chunk in scored[:k]]
    return [Document(page_content=c["content"], metadata=c["metadata"]) for c in top]


def search_knowledge(
    query: str,
    k: int = 5,
    current_slug: str | None = None,
) -> list[Document]:
    vector_store, chunks = _ensure_loaded()
    results: list[Document] = []

    if vector_store is not None:
        try:
            candidates = vector_store.similarity_search(query, k=max(k * 2, 8))
            if current_slug:
                boosted = [
                    d for d in candidates if d.metadata.get("slug") == current_slug
                ]
                others = [
                    d for d in candidates if d.metadata.get("slug") != current_slug
                ]
                results = (boosted + others)[:k]
            else:
                results = candidates[:k]
        except Exception as exc:
            logger.warning("Vector search failed (%s); falling back to keyword search.", exc)

    if not results:
        results = _keyword_search(chunks, query, k=k, current_slug=current_slug)

    # Guarantee at least one chunk from the currently viewed post when relevant
    if current_slug and not any(d.metadata.get("slug") == current_slug for d in results):
        current_chunks = [
            Document(page_content=c["content"], metadata=c["metadata"])
            for c in chunks
            if c["metadata"].get("slug") == current_slug
        ]
        if current_chunks:
            results = [current_chunks[0], *results[: max(0, k - 1)]]

    return results
