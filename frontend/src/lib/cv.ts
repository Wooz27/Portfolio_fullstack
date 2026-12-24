import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import type { Lang } from "@i18n"

const candidateDirs = [
  fileURLToPath(new URL("../../public/cv/", import.meta.url)),
  path.resolve(process.cwd(), "dist/client/cv"),
  path.resolve(process.cwd(), "public/cv"),
]

const candidates: Record<Lang, string[]> = {
  en: ["reynaldo-manzanilla-cv-en.pdf", "reynaldo-manzanilla-cv-es.pdf"],
  es: ["reynaldo-manzanilla-cv-es.pdf", "reynaldo-manzanilla-cv-en.pdf"],
}

export function cvHref(lang: Lang): string {
  for (const file of candidates[lang]) {
    for (const dir of candidateDirs) {
      if (existsSync(path.join(dir, file))) return `/cv/${file}`
    }
  }
  return lang === "en"
    ? "/cv/reynaldo-manzanilla-cv-en.pdf"
    : "/cv/reynaldo-manzanilla-cv-es.pdf"
}
