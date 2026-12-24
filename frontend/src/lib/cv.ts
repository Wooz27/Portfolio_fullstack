import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import type { Lang } from "@i18n"

const cvDir = fileURLToPath(new URL("../../public/cv/", import.meta.url))

const candidates: Record<Lang, string[]> = {
  en: ["reynaldo-manzanilla-cv-en.pdf", "reynaldo-manzanilla-cv-es.pdf"],
  es: ["reynaldo-manzanilla-cv-es.pdf", "reynaldo-manzanilla-cv-en.pdf"],
}

export function cvHref(lang: Lang): string {
  for (const file of candidates[lang]) {
    if (existsSync(path.join(cvDir, file))) return `/cv/${file}`
  }
  return "/cv/reynaldo-manzanilla-cv-es.pdf"
}
