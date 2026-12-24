const explicitApiUrl = (import.meta.env.PUBLIC_API_URL || "").trim();
const backendPort = import.meta.env.PUBLIC_BACKEND_PORT || "8000";

export const API_URL = (
  explicitApiUrl || `http://localhost:${backendPort}/api`
).replace(/\/+$/, "");

export type ApiImage = { id: number; file: string };
export type ApiCodeFragment = { id: number; title: string; code: string };

export type ProjectListItem = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  date: string;
  type: string;
  type_label: string;
  tags: string[];
  stack: string[];
  draft: boolean;
};

export type ProjectDetail = ProjectListItem & {
  content: string;
  demoUrl: string | null;
  repoUrl: string | null;
  images: ApiImage[];
};

export type PostListItem = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  date: string;
  tags: string[];
  stack: string[];
  draft: boolean;
};

export type PostDetail = PostListItem & {
  content: string;
  images: ApiImage[];
  code_fragments: ApiCodeFragment[];
};

export type WorkItem = {
  id: number;
  company: string;
  role: string;
  dateStart: string;
  dateEnd: string;
  content: string;
};

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`API request failed (${response.status}) for ${path}`);
  }
  return (await response.json()) as T;
}

export const getProjects = () => request<ProjectListItem[]>("/projects/");
export const getProject = (slug: string) =>
  request<ProjectDetail>(`/projects/${encodeURIComponent(slug)}/`);
export const getPosts = () => request<PostListItem[]>("/posts/");
export const getPost = (slug: string) =>
  request<PostDetail>(`/posts/${encodeURIComponent(slug)}/`);
export const getWork = () => request<WorkItem[]>("/work/");

export type EntryCollection = "blog" | "projects";

export type Entry = {
  collection: EntryCollection;
  slug: string;
  data: {
    title: string;
    summary: string;
    date: string;
    tags: string[];
    stack: string[];
    draft: boolean;
  };
};

export function postToEntry(post: PostListItem): Entry {
  return {
    collection: "blog",
    slug: post.slug,
    data: {
      title: post.title,
      summary: post.summary,
      date: post.date,
      tags: post.tags,
      stack: post.stack,
      draft: post.draft,
    },
  };
}

export function projectToEntry(project: ProjectListItem): Entry {
  return {
    collection: "projects",
    slug: project.slug,
    data: {
      title: project.title,
      summary: project.summary,
      date: project.date,
      tags: project.tags,
      stack: project.stack,
      draft: project.draft,
    },
  };
}

export function sortEntriesByDate(entries: Entry[]): Entry[] {
  return [...entries].sort(
    (a, b) => new Date(b.data.date).getTime() - new Date(a.data.date).getTime(),
  );
}
