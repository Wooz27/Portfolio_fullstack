import type { Lang } from "@i18n"

export function normalizeBasePath(pathname: string): string {
  let value = pathname || "/"
  if (value === "/es" || value === "/es/") return "/"
  if (value.startsWith("/es/")) value = value.slice(3) || "/"
  if (!value.startsWith("/")) value = `/${value}`
  if (value.length > 1 && value.endsWith("/")) value = value.slice(0, -1)
  return value
}

export function localePath(lang: Lang, path: string): string {
  const base = normalizeBasePath(path)
  if (lang === "es") return base === "/" ? "/es/" : `/es${base}/`
  return base === "/" ? "/" : `${base}/`
}

export function switchLocalePath(pathname: string, target: Lang): string {
  return localePath(target, normalizeBasePath(pathname))
}

export function currentBasePath(pathname: string): string {
  return normalizeBasePath(pathname)
}
