import { formatDate, truncateText } from "@lib/utils"
import type { Entry } from "@lib/api"
import { translate, type Lang } from "@i18n"

type Props = {
  entry: Entry
  lang: Lang
  pill?: boolean
}

export default function ArrowCard(props: Props) {
  const seen = new Set<string>()
  const chips: { label: string; kind: "tag" | "stack" }[] = []

  for (const tag of props.entry.data.tags) {
    const key = tag.trim().toLowerCase()
    if (!key || seen.has(key)) continue
    seen.add(key)
    chips.push({ label: tag, kind: "tag" })
  }

  for (const item of props.entry.data.stack) {
    const key = item.trim().toLowerCase()
    if (!key || seen.has(key)) continue
    seen.add(key)
    chips.push({ label: item, kind: "stack" })
  }

  const collectionPath = props.lang === "es" ? `/es/${props.entry.collection}` : `/${props.entry.collection}`

  return (
    <a href={`${collectionPath}/${props.entry.slug}/`} class="group p-4 gap-3 flex items-center border rounded-lg hover:bg-black/5 hover:dark:bg-white/10 border-black/15 dark:border-white/20 transition-colors duration-200 ease-out">
      <div class="w-full min-w-0 group-hover:text-black group-hover:dark:text-white blend">
        <div class="flex flex-wrap items-center gap-2">
          {props.pill && (
            <div class="text-xs font-medium capitalize px-2 py-0.5 rounded-full border border-black/20 dark:border-white/25 text-black/80 dark:text-white/85">
              {translate(props.lang, props.entry.collection === "blog" ? "card.post" : "card.project")}
            </div>
          )}
          <div class="text-xs font-medium uppercase tracking-wide text-black/75 dark:text-white/80">
            {formatDate(props.entry.data.date, props.lang)}
          </div>
          {props.entry.data.isFallbackEs && (
            <span
              title={translate(props.lang, "card.fallbackLangTitle")}
              class="text-[11px] font-semibold uppercase px-1.5 py-0.5 rounded border border-black/20 dark:border-white/25 text-black/75 dark:text-white/80"
            >
              ES
            </span>
          )}
        </div>
        <div class="font-semibold mt-2.5 text-black dark:text-white line-clamp-2">
          {props.entry.data.title}
        </div>

        <div class="text-sm mt-1 line-clamp-2 text-black/80 dark:text-white/80">
          {props.entry.data.summary}
        </div>

        {chips.length > 0 && (
          <ul class="flex flex-wrap mt-3 gap-1.5 min-w-0">
            {chips.map((chip) => (
              <li
                class={
                  chip.kind === "tag"
                    ? "text-xs font-medium uppercase py-0.5 px-2 rounded bg-black/8 dark:bg-white/15 text-black/80 dark:text-white/85"
                    : "text-xs font-medium uppercase py-0.5 px-2 rounded border border-black/20 dark:border-white/25 text-black/80 dark:text-white/85"
                }
                title={chip.label}
              >
                {truncateText(chip.label, 20)}
              </li>
            ))}
          </ul>
        )}
      </div>
      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 stroke-current group-hover:stroke-black group-hover:dark:stroke-white">
        <line x1="5" y1="12" x2="19" y2="12" class="scale-x-0 group-hover:scale-x-100 translate-x-4 group-hover:translate-x-1 transition-all duration-300 ease-in-out" />
        <polyline points="12 5 19 12 12 19" class="translate-x-0 group-hover:translate-x-1 transition-all duration-300 ease-in-out" />
      </svg>
    </a>
  )
}
