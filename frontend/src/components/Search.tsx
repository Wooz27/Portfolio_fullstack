import { createMemo, createSignal, For } from "solid-js"
import Fuse from "fuse.js"
import ArrowCard from "@components/ArrowCard"
import SearchBar from "@components/SearchBar"
import type { Entry } from "@lib/api"
import { translate, type Lang } from "@i18n"

type Props = {
  data: Entry[]
  lang: Lang
}

export default function Search(props: Props) {
  const [query, setQuery] = createSignal("")
  const [oldestFirst, setOldestFirst] = createSignal(false)

  const fuse = new Fuse(props.data, {
    keys: ["slug", "data.title", "data.summary", "data.tags", "data.stack"],
    includeMatches: true,
    minMatchCharLength: 2,
    threshold: 0.4,
  })

  const popularTopics = createMemo(() => {
    const counts = new Map<string, { label: string; count: number }>()
    for (const entry of props.data) {
      for (const term of [...entry.data.stack, ...entry.data.tags]) {
        const key = term.trim().toLowerCase()
        if (!key) continue
        const existing = counts.get(key)
        if (existing) {
          existing.count += 1
        } else {
          counts.set(key, { label: term.trim(), count: 1 })
        }
      }
    }
    return [...counts.values()]
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, 8)
      .map((item) => item.label)
  })

  const results = createMemo<Entry[]>(() => {
    const value = query().trim()
    if (value.length < 2) return []
    const matched = fuse.search(value).map((result) => result.item)
    return matched.sort((a, b) => {
      const diff =
        new Date(b.data.date).getTime() - new Date(a.data.date).getTime()
      return oldestFirst() ? -diff : diff
    })
  })

  const recentEntries = createMemo(() => props.data.slice(0, 6))

  const onSearchInput = (e: Event) => {
    const target = e.target as HTMLInputElement
    setQuery(target.value)
  }

  const t = (key: string, params?: Record<string, string | number>) =>
    translate(props.lang, key, params)

  return (
    <div class="flex flex-col">
      <p class="text-sm text-black/75 dark:text-white/80 mb-4">
        {t("search.hint")}
      </p>

      <SearchBar
        onSearchInput={onSearchInput}
        query={query}
        setQuery={setQuery}
        placeholderText={t("search.placeholder")}
        clearLabel={t("search.clear")}
      />

      {popularTopics().length > 0 && (
        <div class="flex flex-wrap gap-2 mt-4">
          <For each={popularTopics()}>
            {(topic) => (
              <button
                type="button"
                onClick={() => setQuery(topic)}
                class="text-xs font-medium uppercase px-2.5 py-1 rounded border border-black/15 dark:border-white/25 bg-black/5 dark:bg-white/10 text-black/80 dark:text-white/85 hover:bg-black/10 dark:hover:bg-white/20 transition-colors duration-200"
              >
                {topic}
              </button>
            )}
          </For>
        </div>
      )}

      {query().trim().length >= 2 ? (
        <div class="mt-10">
          {results().length >= 1 ? (
            <>
              <div class="flex items-center justify-between gap-3 mb-3">
                <div class="text-xs font-medium uppercase tracking-wide text-black/75 dark:text-white/80">
                  {t("search.results", {
                    count: results().length,
                    query: query().trim(),
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setOldestFirst(!oldestFirst())}
                  class="flex items-center gap-1 shrink-0 stroke-black/75 dark:stroke-white/80 text-black/80 dark:text-white/85 hover:text-black dark:hover:text-white text-xs font-medium uppercase tracking-wide"
                >
                  <span>
                    {t(oldestFirst() ? "search.descending" : "search.ascending")}
                  </span>
                  <svg aria-hidden="true" class="size-4">
                    <use
                      href="/ui.svg#sort-descending"
                      class={oldestFirst() ? "block" : "hidden"}
                    />
                    <use
                      href="/ui.svg#sort-ascending"
                      class={oldestFirst() ? "hidden" : "block"}
                    />
                  </svg>
                </button>
              </div>
              <ul class="flex flex-col gap-3">
                <For each={results()}>
                  {(result) => (
                    <li>
                      <ArrowCard entry={result} pill={true} lang={props.lang} />
                    </li>
                  )}
                </For>
              </ul>
            </>
          ) : (
            <p class="text-sm text-black/75 dark:text-white/80">
              {t("search.noResults", { query: query().trim() })}
            </p>
          )}
        </div>
      ) : (
        recentEntries().length > 0 && (
          <div class="mt-10">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-black/75 dark:text-white/80 mb-3">
              {t("search.recent")}
            </h2>
            <ul class="flex flex-col gap-3">
              <For each={recentEntries()}>
                {(entry) => (
                  <li>
                    <ArrowCard entry={entry} pill={true} lang={props.lang} />
                  </li>
                )}
              </For>
            </ul>
          </div>
        )
      )}
    </div>
  )
}
