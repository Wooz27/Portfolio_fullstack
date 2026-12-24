import type { Lang } from "@i18n"

const runtimeEnv =
  typeof process !== "undefined" && process.env ? process.env : {}

const internalApiUrl = (
  runtimeEnv.INTERNAL_API_URL ||
  import.meta.env.INTERNAL_API_URL ||
  ""
).trim()
const publicApiUrl = (
  runtimeEnv.PUBLIC_API_URL ||
  import.meta.env.PUBLIC_API_URL ||
  ""
).trim()
const backendPort =
  runtimeEnv.PUBLIC_BACKEND_PORT ||
  runtimeEnv.BACKEND_PORT ||
  import.meta.env.PUBLIC_BACKEND_PORT ||
  "8000"

const isAbsoluteUrl = (val: string) => /^https?:\/\//i.test(val)

export const API_URL = (
  internalApiUrl ||
  (isAbsoluteUrl(publicApiUrl) ? publicApiUrl : "") ||
  `http://localhost:${backendPort}/api`
).replace(/\/+$/, "")

const useRelativeMedia = publicApiUrl.startsWith("/")

const mediaOrigin = (() => {
  if (useRelativeMedia) return "/"
  const source = isAbsoluteUrl(publicApiUrl) ? publicApiUrl : API_URL
  try {
    return `${new URL(source).origin}/`
  } catch {
    return "/"
  }
})()

export function resolveMediaUrl(file: string): string {
  if (!file) return file
  try {
    const parsed = new URL(file, mediaOrigin === "/" ? "http://localhost/" : mediaOrigin)
    const marker = "/media/"
    const index = parsed.pathname.indexOf(marker)
    if (index !== -1) {
      const relative = `${parsed.pathname.slice(index)}${parsed.search}`
      return useRelativeMedia ? relative : `${mediaOrigin}${relative.slice(1)}`
    }
    if (file.startsWith("/media/")) {
      return useRelativeMedia ? file : `${mediaOrigin}${file.slice(1)}`
    }
    return file
  } catch {
    return file
  }
}

export class ApiError extends Error {
  status: number
  constructor(status: number, path: string) {
    super(`API request failed (${status}) for ${path}`)
    this.status = status
  }
}

export type ApiImage = { id: number; file: string }
export type ApiCodeFragment = { id: number; title: string; code: string }

export type ProjectListItem = {
  id: number
  slug: string
  title: string
  title_en?: string
  summary: string
  summary_en?: string
  date: string
  type: string
  type_label: string
  tags: string[]
  stack: string[]
  draft: boolean
}

export type ProjectDetail = ProjectListItem & {
  content: string
  content_en?: string
  demoUrl: string | null
  repoUrl: string | null
  images: ApiImage[]
}

export type PostListItem = {
  id: number
  slug: string
  title: string
  title_en?: string
  summary: string
  summary_en?: string
  date: string
  tags: string[]
  stack: string[]
  draft: boolean
}

export type PostDetail = PostListItem & {
  content: string
  content_en?: string
  images: ApiImage[]
  code_fragments: ApiCodeFragment[]
}

export type WorkItem = {
  id: number
  company: string
  role: string
  role_en?: string
  dateStart: string
  dateEnd: string
  content: string
  content_en?: string
}

export type AboutParagraphItem = {
  id: number
  content: string
  content_en?: string
  order: number
}

export type EducationItem = {
  id: number
  title: string
  title_en?: string
  institution: string
  period: string
  period_en?: string
  description: string
  description_en?: string
  order: number
}

export type InfrastructureItem = {
  id: number
  title: string
  title_en?: string
  description: string
  description_en?: string
  order: number
}

export type SpokenLanguageItem = {
  id: number
  name: string
  name_en?: string
  level: string
  level_en?: string
  order: number
}

export type AboutOverview = {
  about: AboutParagraphItem[]
  education: EducationItem[]
  infrastructure: InfrastructureItem[]
  languages: SpokenLanguageItem[]
}

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { Accept: "application/json" },
  })
  if (!response.ok) {
    throw new ApiError(response.status, path)
  }
  return (await response.json()) as T
}

export const getProjects = () => request<ProjectListItem[]>("/projects/")
export const getProject = (slug: string) =>
  request<ProjectDetail>(`/projects/${encodeURIComponent(slug)}/`)
export const getPosts = () => request<PostListItem[]>("/posts/")
export const getPost = (slug: string) =>
  request<PostDetail>(`/posts/${encodeURIComponent(slug)}/`)
export const getWork = () => request<WorkItem[]>("/work/")
export const getAbout = () => request<AboutOverview>("/about/")

export function pickLocalized(
  base: string,
  english: string | undefined,
  lang: Lang,
): string {
  if (lang === "en" && english && english.trim() !== "") return english
  return base
}

export function uniqueStrings(values: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const value of values) {
    const key = value.trim().toLowerCase()
    if (key === "" || seen.has(key)) continue
    seen.add(key)
    result.push(value.trim())
  }
  return result
}

export type EntryCollection = "blog" | "projects"

export type Entry = {
  collection: EntryCollection
  slug: string
  data: {
    title: string
    summary: string
    date: string
    tags: string[]
    stack: string[]
    draft: boolean
    isFallbackEs?: boolean
  }
}

export function postToEntry(post: PostListItem, lang: Lang): Entry {
  const hasEnTitle = Boolean(post.title_en && post.title_en.trim() !== "")
  return {
    collection: "blog",
    slug: post.slug,
    data: {
      title: pickLocalized(post.title, post.title_en, lang),
      summary: pickLocalized(post.summary, post.summary_en, lang),
      date: post.date,
      tags: uniqueStrings(post.tags),
      stack: uniqueStrings(post.stack),
      draft: post.draft,
      isFallbackEs: lang === "en" && !hasEnTitle,
    },
  }
}

export function projectToEntry(project: ProjectListItem, lang: Lang): Entry {
  const hasEnTitle = Boolean(project.title_en && project.title_en.trim() !== "")
  return {
    collection: "projects",
    slug: project.slug,
    data: {
      title: pickLocalized(project.title, project.title_en, lang),
      summary: pickLocalized(project.summary, project.summary_en, lang),
      date: project.date,
      tags: uniqueStrings(project.tags),
      stack: uniqueStrings(project.stack),
      draft: project.draft,
      isFallbackEs: lang === "en" && !hasEnTitle,
    },
  }
}

export function sortEntriesByDate(entries: Entry[]): Entry[] {
  return [...entries].sort(
    (a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime(),
  )
}
