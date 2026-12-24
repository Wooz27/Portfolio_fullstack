import rss from "@astrojs/rss"
import { getPosts, getProjects, postToEntry, projectToEntry, sortEntriesByDate } from "@lib/api"
import { SITE } from "@consts"

export async function GET(context: { site: string }) {
  const [posts, projects] = await Promise.all([getPosts(), getProjects()])
  const entries = sortEntriesByDate([
    ...posts.map(postToEntry),
    ...projects.map(projectToEntry),
  ])

  return rss({
    title: SITE.TITLE,
    description: SITE.DESCRIPTION,
    site: context.site,
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.summary,
      pubDate: new Date(entry.data.date),
      link: `/${entry.collection}/${entry.slug}/`,
    })),
  })
}
