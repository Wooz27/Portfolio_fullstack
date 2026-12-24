import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(
  date: Date | string,
  lang: "en" | "es" = "en",
) {
  const parsed = typeof date === "string" ? new Date(date) : date
  return Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(parsed)
}

export function readingMinutes(html: string) {
  const textOnly = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
  const wordCount = textOnly === "" ? 0 : textOnly.split(" ").length
  return Math.max(1, Math.round(wordCount / 200))
}

export function readingTime(html: string) {
  return `${readingMinutes(html)} min read`
}

export function truncateText(str: string, maxLength: number): string {
  const ellipsis = "…"

  if (str.length <= maxLength) return str

  const trimmed = str.trimEnd()
  if (trimmed.length <= maxLength) return trimmed

  const cutoff = maxLength - ellipsis.length
  const sliced = str.slice(0, cutoff).trimEnd()

  return sliced + ellipsis
}
