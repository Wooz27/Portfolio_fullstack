import { createEffect, createSignal, For, onCleanup, onMount, Show } from "solid-js"
import { translate, type Lang } from "@i18n"

type Source = {
  type: string
  title: string
  url: string
}

type StatusPhase = "analyzing" | "searching" | "tool" | "reading" | "summarizing"

type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  sources?: Source[]
  streaming?: boolean
  statusPhase?: StatusPhase
  statusText?: string
  error?: boolean
}

type Props = {
  lang: Lang
  currentSlug?: string
  currentTitle?: string
}

const STORAGE_MESSAGES_KEY = "portfolio_blog_chat_messages_v1"
const STORAGE_THREAD_KEY = "portfolio_blog_chat_thread_v1"

function getRuntimeApiBase(): string {
  const explicit = (import.meta.env.PUBLIC_API_URL || "").trim()
  if (explicit) return explicit.replace(/\/+$/, "")
  const port = import.meta.env.PUBLIC_BACKEND_PORT || "8000"
  if (typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.hostname}:${port}/api`
  }
  return `http://localhost:${port}/api`
}

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return `t-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

type TextSegment =
  | { type: "text"; value: string }
  | { type: "bold"; value: string }
  | { type: "code"; value: string }

function parseInlineMarkdown(text: string): TextSegment[] {
  const segments: TextSegment[] = []
  const regex = /(\*\*[^*\n]+\*\*|`[^`\n]+`)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, match.index) })
    }
    const token = match[0]
    if (token.startsWith("**")) {
      segments.push({ type: "bold", value: token.slice(2, -2) })
    } else {
      segments.push({ type: "code", value: token.slice(1, -1) })
    }
    lastIndex = match.index + token.length
  }
  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) })
  }
  return segments
}

export default function BlogAssistant(props: Props) {
  const [open, setOpen] = createSignal(false)
  const [input, setInput] = createSignal("")
  const [loading, setLoading] = createSignal(false)
  const [threadId, setThreadId] = createSignal("")
  const [messages, setMessages] = createSignal<ChatMessage[]>([])
  const [mobileViewport, setMobileViewport] = createSignal<{
    height: number
    offsetTop: number
  } | null>(null)

  let scrollRef: HTMLDivElement | undefined
  let inputRef: HTMLInputElement | undefined
  let abortController: AbortController | null = null

  const isDesktop = () =>
    typeof window !== "undefined" && window.matchMedia("(min-width: 640px)").matches

  const t = (key: string) => translate(props.lang, key)

  const suggestions = () =>
    props.currentSlug
      ? [
          t("assistant.promptPost1"),
          t("assistant.promptPost2"),
          t("assistant.promptPost3"),
        ]
      : [
          t("assistant.promptIndex1"),
          t("assistant.promptIndex2"),
          t("assistant.promptIndex3"),
        ]

  function scrollToBottom() {
    if (scrollRef) {
      scrollRef.scrollTop = scrollRef.scrollHeight
    }
  }

  onMount(() => {
    try {
      const savedThread = sessionStorage.getItem(STORAGE_THREAD_KEY)
      setThreadId(savedThread || makeId())
      const savedMessages = sessionStorage.getItem(STORAGE_MESSAGES_KEY)
      if (savedMessages) {
        const parsed = JSON.parse(savedMessages)
        if (Array.isArray(parsed)) {
          setMessages(parsed.map((m) => ({ ...m, streaming: false })))
        }
      }
    } catch {
      setThreadId(makeId())
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open()) {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    onCleanup(() => {
      window.removeEventListener("keydown", onKeyDown)
      abortController?.abort()
    })
  })

  createEffect(() => {
    const list = messages()
    const tid = threadId()
    try {
      if (tid) sessionStorage.setItem(STORAGE_THREAD_KEY, tid)
      sessionStorage.setItem(
        STORAGE_MESSAGES_KEY,
        JSON.stringify(
          list.slice(-30).map((m) => ({
            ...m,
            streaming: false,
            statusPhase: undefined,
            statusText: undefined,
          })),
        ),
      )
    } catch {
      // Ignore storage quota issues
    }
    if (open()) {
      queueMicrotask(scrollToBottom)
    }
  })

  createEffect(() => {
    const isOpen = open()
    if (typeof window === "undefined" || typeof document === "undefined") return

    const syncViewport = () => {
      if (isDesktop() || !isOpen) {
        setMobileViewport(null)
        return
      }
      const vv = window.visualViewport
      if (vv) {
        setMobileViewport({
          height: Math.round(vv.height),
          offsetTop: Math.max(0, Math.round(vv.offsetTop)),
        })
      } else {
        setMobileViewport({ height: window.innerHeight, offsetTop: 0 })
      }
      queueMicrotask(scrollToBottom)
    }

    if (isOpen && !isDesktop()) {
      const prevOverflow = document.body.style.overflow
      document.body.style.overflow = "hidden"
      syncViewport()
      window.visualViewport?.addEventListener("resize", syncViewport)
      window.visualViewport?.addEventListener("scroll", syncViewport)
      window.addEventListener("resize", syncViewport)
      onCleanup(() => {
        document.body.style.overflow = prevOverflow
        window.visualViewport?.removeEventListener("resize", syncViewport)
        window.visualViewport?.removeEventListener("scroll", syncViewport)
        window.removeEventListener("resize", syncViewport)
        setMobileViewport(null)
      })
    } else {
      setMobileViewport(null)
    }
  })

  function toggleOpen() {
    const next = !open()
    setOpen(next)
    if (next) {
      queueMicrotask(() => {
        scrollToBottom()
        if (isDesktop()) {
          inputRef?.focus()
        }
      })
    }
  }

  function resetConversation() {
    abortController?.abort()
    abortController = null
    setLoading(false)
    const fresh = makeId()
    setThreadId(fresh)
    setMessages([])
    try {
      sessionStorage.setItem(STORAGE_THREAD_KEY, fresh)
      sessionStorage.removeItem(STORAGE_MESSAGES_KEY)
    } catch {
      // ignore
    }
    if (isDesktop()) {
      inputRef?.focus()
    }
  }

  async function sendMessage(rawText?: string) {
    const text = (rawText ?? input()).trim()
    if (!text || loading()) return

    setInput("")
    const userMsg: ChatMessage = {
      id: makeId(),
      role: "user",
      content: text,
    }
    const assistantId = makeId()
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      streaming: true,
      statusPhase: "analyzing",
      statusText: t("assistant.statusAnalyzing"),
    }
    setMessages((prev) => [...prev, userMsg, assistantPlaceholder])
    setLoading(true)

    abortController?.abort()
    abortController = new AbortController()

    const updateAssistant = (updater: (msg: ChatMessage) => ChatMessage) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? updater(m) : m)),
      )
    }

    try {
      const apiBase = getRuntimeApiBase()
      const response = await fetch(`${apiBase}/assistant/chat/stream/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          message: text,
          thread_id: threadId() || undefined,
          lang: props.lang,
          current_slug: props.currentSlug || "",
        }),
        signal: abortController.signal,
      })

      if (!response.ok || !response.body) {
        let errorMsg = t("assistant.errorNetwork")
        try {
          const payload = await response.json()
          if (payload?.detail) errorMsg = String(payload.detail)
        } catch {
          // ignore
        }
        updateAssistant((m) => ({
          ...m,
          content: errorMsg,
          streaming: false,
          error: true,
        }))
        return
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder("utf-8")
      let buffer = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        let boundary = buffer.indexOf("\n\n")
        while (boundary !== -1) {
          const rawEvent = buffer.slice(0, boundary)
          buffer = buffer.slice(boundary + 2)
          boundary = buffer.indexOf("\n\n")

          let eventName = "message"
          const dataLines: string[] = []
          for (const line of rawEvent.split("\n")) {
            if (line.startsWith("event:")) {
              eventName = line.slice(6).trim()
            } else if (line.startsWith("data:")) {
              dataLines.push(line.slice(5).trim())
            }
          }
          if (dataLines.length === 0) continue

          let payload: any = null
          try {
            payload = JSON.parse(dataLines.join("\n"))
          } catch {
            continue
          }

          if (eventName === "meta" && payload?.thread_id) {
            setThreadId(String(payload.thread_id))
          } else if (eventName === "status" && typeof payload?.text === "string") {
            updateAssistant((m) => ({
              ...m,
              statusPhase: (payload.phase as StatusPhase) || m.statusPhase,
              statusText: payload.text,
            }))
            queueMicrotask(scrollToBottom)
          } else if (eventName === "token" && typeof payload?.text === "string") {
            updateAssistant((m) => ({
              ...m,
              content: m.content + payload.text,
              statusText: undefined,
              statusPhase: undefined,
            }))
            queueMicrotask(scrollToBottom)
          } else if (eventName === "done") {
            if (payload?.thread_id) setThreadId(String(payload.thread_id))
            updateAssistant((m) => ({
              ...m,
              streaming: false,
              statusText: undefined,
              statusPhase: undefined,
              sources: Array.isArray(payload?.sources) ? payload.sources : m.sources,
            }))
          } else if (eventName === "error") {
            updateAssistant((m) => ({
              ...m,
              content: payload?.detail || t("assistant.errorNetwork"),
              streaming: false,
              statusText: undefined,
              statusPhase: undefined,
              error: true,
            }))
          }
        }
      }

      updateAssistant((m) => ({
        ...m,
        streaming: false,
        content: m.content.trim() || t("assistant.errorNetwork"),
      }))
    } catch (err: any) {
      if (err?.name === "AbortError") return
      updateAssistant((m) => ({
        ...m,
        content: t("assistant.errorNetwork"),
        streaming: false,
        error: true,
      }))
    } finally {
      setLoading(false)
      abortController = null
    }
  }

  const onSubmit = (e: Event) => {
    e.preventDefault()
    void sendMessage()
  }

  const mobileSheetStyle = () => {
    const vp = mobileViewport()
    if (!vp) return undefined
    return {
      height: `${vp.height}px`,
      top: `${vp.offsetTop}px`,
    }
  }

  return (
    <>
      <Show when={open()}>
        <section
          aria-label={t("assistant.title")}
          style={mobileSheetStyle()}
          class="fixed inset-0 z-[60] flex h-[100dvh] w-full flex-col overflow-hidden bg-white dark:bg-neutral-950 text-black/85 dark:text-white/85 sm:inset-auto sm:bottom-22 sm:right-5 sm:z-50 sm:h-[580px] sm:max-h-[calc(100dvh-7.5rem)] sm:w-[400px] sm:rounded-2xl sm:border sm:border-black/15 sm:dark:border-white/20 sm:shadow-2xl"
        >
          <div class="flex items-center justify-between gap-2 border-b border-black/10 dark:border-white/15 px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5 sm:py-3">
            <div class="flex items-center gap-3 sm:gap-2.5 min-w-0">
              <img
                src="/logo-mark.webp"
                alt=""
                aria-hidden="true"
                width="36"
                height="36"
                class="size-9 sm:size-8 shrink-0 rounded-full object-cover ring-1 ring-black/15 dark:ring-white/25"
              />
              <div class="min-w-0">
                <div class="text-base sm:text-sm font-semibold text-black dark:text-white truncate">
                  {t("assistant.title")}
                </div>
                <div class="text-xs text-black/65 dark:text-white/65 truncate">
                  {t("assistant.subtitle")}
                </div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 sm:gap-1 shrink-0">
              <button
                type="button"
                onClick={resetConversation}
                aria-label={t("assistant.resetAria")}
                title={t("assistant.resetAria")}
                class="flex size-10 sm:size-8 items-center justify-center rounded-full border border-black/10 dark:border-white/15 sm:border-transparent text-black/75 dark:text-white/80 hover:bg-black/5 dark:hover:bg-white/15 hover:text-black dark:hover:text-white transition-colors"
              >
                <svg
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="size-4"
                >
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("assistant.closeAria")}
                class="flex size-10 sm:size-8 items-center justify-center rounded-full border border-black/10 dark:border-white/15 sm:border-transparent text-black/75 dark:text-white/80 hover:bg-black/5 dark:hover:bg-white/15 hover:text-black dark:hover:text-white transition-colors"
              >
                <svg
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="size-4"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            class="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:py-3.5 space-y-3.5 sm:space-y-3"
          >
            <Show
              when={messages().length > 0}
              fallback={
                <div class="space-y-4 sm:space-y-3 py-2">
                  <p class="text-[15px] sm:text-sm leading-relaxed text-black/80 dark:text-white/85">
                    {t("assistant.welcome")}
                  </p>
                  <div class="flex flex-col gap-2 sm:gap-1.5">
                    <For each={suggestions()}>
                      {(prompt) => (
                        <button
                          type="button"
                          onClick={() => void sendMessage(prompt)}
                          class="text-left text-sm sm:text-xs font-medium px-3.5 py-3 sm:px-3 sm:py-2 rounded-xl sm:rounded-lg border border-black/15 dark:border-white/20 bg-black/[0.03] dark:bg-white/[0.05] text-black/85 dark:text-white/90 hover:bg-black/10 dark:hover:bg-white/15 active:scale-[0.99] transition"
                        >
                          {prompt}
                        </button>
                      )}
                    </For>
                  </div>
                </div>
              }
            >
              <For each={messages()}>
                {(msg) => (
                  <div
                    class={
                      msg.role === "user"
                        ? "flex justify-end"
                        : "flex flex-col items-start gap-1.5"
                    }
                  >
                    <div
                      class={
                        msg.role === "user"
                          ? "max-w-[85%] rounded-2xl rounded-br-sm bg-black dark:bg-white text-white dark:text-black px-3.5 py-2 text-sm leading-relaxed"
                          : msg.error
                            ? "max-w-[92%] rounded-2xl rounded-bl-sm border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-sm leading-relaxed text-red-700 dark:text-red-300"
                            : "max-w-[92%] rounded-2xl rounded-bl-sm border border-black/10 dark:border-white/15 bg-black/[0.04] dark:bg-white/[0.06] px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap text-black/90 dark:text-white/90"
                      }
                    >
                      <Show
                        when={msg.content.length > 0}
                        fallback={
                          <span
                            role="status"
                            aria-live="polite"
                            class="inline-flex items-center gap-2 text-xs text-black/75 dark:text-white/80"
                          >
                            <Show
                              when={msg.statusPhase === "searching"}
                              fallback={
                                <Show
                                  when={msg.statusPhase === "reading"}
                                  fallback={
                                    <Show
                                      when={msg.statusPhase === "tool" || msg.statusPhase === "summarizing"}
                                      fallback={
                                        <span
                                          aria-hidden="true"
                                          class="size-2 rounded-full bg-current opacity-70 animate-pulse"
                                        />
                                      }
                                    >
                                      <svg
                                        aria-hidden="true"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="2"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        class="size-3.5 shrink-0 animate-pulse"
                                      >
                                        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                                      </svg>
                                    </Show>
                                  }
                                >
                                  <svg
                                    aria-hidden="true"
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    class="size-3.5 shrink-0 animate-pulse"
                                  >
                                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                                  </svg>
                                </Show>
                              }
                            >
                              <svg
                                aria-hidden="true"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                class="size-3.5 shrink-0 animate-pulse"
                              >
                                <circle cx="11" cy="11" r="8" />
                                <path d="m21 21-4.3-4.3" />
                              </svg>
                            </Show>
                            <span>{msg.statusText || t("assistant.statusAnalyzing")}</span>
                          </span>
                        }
                      >
                        <For each={parseInlineMarkdown(msg.content)}>
                          {(seg) =>
                            seg.type === "bold" ? (
                              <strong class="font-semibold text-black dark:text-white">
                                {seg.value}
                              </strong>
                            ) : seg.type === "code" ? (
                              <code class="rounded bg-black/10 dark:bg-white/15 px-1 py-0.5 text-xs font-mono">
                                {seg.value}
                              </code>
                            ) : (
                              seg.value
                            )
                          }
                        </For>
                      </Show>
                      <Show when={msg.streaming && msg.content.length > 0}>
                        <span
                          aria-hidden="true"
                          class="ml-0.5 inline-block h-3.5 w-1.5 align-middle bg-current opacity-75 animate-pulse"
                        />
                      </Show>
                    </div>

                    <Show when={msg.sources && msg.sources.length > 0}>
                      <div class="flex flex-wrap items-center gap-1.5 pl-1">
                        <span class="text-[11px] font-semibold uppercase tracking-wide text-black/60 dark:text-white/60">
                          {t("assistant.sources")}:
                        </span>
                        <For each={msg.sources}>
                          {(src) => (
                            <a
                              href={src.url}
                              target={src.type === "cv" ? "_blank" : undefined}
                              rel={src.type === "cv" ? "noopener noreferrer" : undefined}
                              class="text-xs px-2 py-0.5 rounded border border-black/15 dark:border-white/20 text-black/80 dark:text-white/85 hover:bg-black/5 dark:hover:bg-white/15 transition-colors truncate max-w-[220px]"
                            >
                              {src.title}
                            </a>
                          )}
                        </For>
                      </div>
                    </Show>
                  </div>
                )}
              </For>
            </Show>
          </div>

          <form
            onSubmit={onSubmit}
            class="flex items-center gap-2 border-t border-black/10 dark:border-white/15 px-3.5 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:p-3 bg-white dark:bg-neutral-950"
          >
            <input
              ref={inputRef}
              type="text"
              enterkeyhint="send"
              value={input()}
              maxLength={600}
              disabled={loading()}
              onInput={(e) => setInput(e.currentTarget.value)}
              placeholder={t("assistant.placeholder")}
              class="flex-1 min-w-0 rounded-xl sm:rounded-lg border border-black/15 dark:border-white/20 bg-black/[0.03] dark:bg-white/[0.05] px-3.5 py-2.5 sm:px-3 sm:py-2 text-base sm:text-sm text-black dark:text-white placeholder:text-black/50 dark:placeholder:text-white/50 outline-none focus:!outline-none focus-visible:!outline-none focus:border-black/60 dark:focus:border-white/75 focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20 disabled:opacity-60 transition"
            />
            <button
              type="submit"
              disabled={loading() || input().trim().length === 0}
              aria-label={t("assistant.sendAria")}
              class="flex size-11 sm:size-9 shrink-0 items-center justify-center rounded-xl sm:rounded-lg bg-black dark:bg-white text-white dark:text-black hover:opacity-85 disabled:opacity-35 transition-opacity"
            >
              <svg
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="size-4"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </form>
        </section>
      </Show>

      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open()}
        aria-label={open() ? t("assistant.closeAria") : t("assistant.openAria")}
        classList={{ "hidden sm:flex": open(), flex: !open() }}
        class="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 group size-13 items-center justify-center rounded-full border border-black/20 dark:border-white/25 bg-black dark:bg-white text-white dark:text-black shadow-lg hover:scale-105 transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <Show
          when={open()}
          fallback={
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="size-5"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          }
        >
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="size-5"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </Show>
      </button>
    </>
  )
}
