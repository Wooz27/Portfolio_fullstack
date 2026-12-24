import { createMemo, createSignal, For, onMount } from "solid-js"
import Fuse from "fuse.js"
import ArrowCard from "@components/ArrowCard"
import { cn } from "@lib/utils"
import SearchBar from "@components/SearchBar"
import type { Entry } from "@lib/api"
import { translate, type Lang } from "@i18n"

type Props = {
  entryType: "posts" | "projects"
  tags: string[]
  data: Entry[]
  lang: Lang
}

const DEFAULT_VISIBLE_TAGS = 8

export default function SearchCollection(props: Props) {
  const [query, setQuery] = createSignal("")
  const [filter, setFilter] = createSignal(new Set<string>())
  const [descending, setDescending] = createSignal(false)
  const [showAllTags, setShowAllTags] = createSignal(false)

  const fuse = new Fuse(props.data, {
    keys: ["slug", "data.title", "data.summary", "data.tags", "data.stack"],
    includeMatches: true,
    minMatchCharLength: 2,
    threshold: 0.4,
  })

  // Sort tags by usage frequency (then alphabetically) so the most relevant tags appear first
  const orderedTags = createMemo(() => {
    const counts = new Map<string, number>()
    for (const entry of props.data) {
      for (const tag of entry.data.tags) {
        const key = tag.toLowerCase()
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
    }
    return [...props.tags].sort((a, b) => {
      const diff = (counts.get(b.toLowerCase()) ?? 0) - (counts.get(a.toLowerCase()) ?? 0)
      return diff !== 0 ? diff : a.localeCompare(b)
    })
  })

  // Synchronous memo ensures SSR renders the real count (no flash of "0 of 8")
  const collection = createMemo<Entry[]>(() => {
    const text = query()
    const selected = filter()
    const reversed = descending()

    const base =
      text.length < 2
        ? props.data
        : fuse.search(text).map((result) => result.item)

    const filtered = base.filter((entry) =>
      Array.from(selected).every((value) =>
        entry.data.tags.some(
          (tag: string) => tag.toLowerCase() === String(value).toLowerCase(),
        ),
      ),
    )

    return reversed ? [...filtered].reverse() : filtered
  })

  const visibleTags = createMemo(() => {
    const all = orderedTags()
    if (showAllTags() || all.length <= DEFAULT_VISIBLE_TAGS) return all
    const selected = filter()
    const top = all.slice(0, DEFAULT_VISIBLE_TAGS)
    const extras = all.slice(DEFAULT_VISIBLE_TAGS).filter((tag) => selected.has(tag))
    return [...top, ...extras]
  })

  function toggleDescending() {
    setDescending(!descending())
  }

  function toggleTag(tag: string) {
    setFilter((prev) =>
      new Set(
        prev.has(tag)
          ? [...prev].filter((t) => t !== tag)
          : [...prev, tag],
      ),
    )
  }

  function clearFilters() {
    setFilter(new Set<string>())
  }

  const onSearchInput = (e: Event) => {
    const target = e.target as HTMLInputElement
    setQuery(target.value)
  }

  onMount(() => {
    const wrapper = document.getElementById("search-collection-wrapper")
    if (wrapper) {
      wrapper.style.minHeight = "unset"
    }
  })

  const t = (key: string, params?: Record<string, string | number>) =>
    translate(props.lang, key, params)

  return (
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <div class="col-span-3 sm:col-span-1 min-w-0">
        <div class="sm:sticky sm:top-24 sm:mt-7">
          <SearchBar
            onSearchInput={onSearchInput}
            query={query}
            setQuery={setQuery}
            placeholderText={t(
              props.entryType === "posts"
                ? "search.searchPosts"
                : "search.searchProjects",
            )}
            clearLabel={t("search.clear")}
          />
          <div class="relative flex flex-row justify-between items-center w-full">
            <p class="text-sm font-semibold uppercase my-4 text-black dark:text-white">
              {t("search.tags")}
            </p>
            {filter().size > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                aria-label={t("search.clear")}
                class="flex justify-center items-center size-8 rounded stroke-black/65 dark:stroke-white/70 hover:stroke-black dark:hover:stroke-white focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <svg aria-hidden="true" class="size-5">
                  <use href={`/ui.svg#x`} />
                </svg>
              </button>
            )}
          </div>
          <div class="relative">
            <ul class="flex flex-nowrap overflow-x-auto pb-2 pr-8 sm:pr-0 sm:flex-col sm:flex-wrap sm:overflow-visible sm:pb-0 gap-1.5">
              <For each={visibleTags()}>
                {(tag) => (
                  <li class="shrink-0 sm:w-full">
                    <button
                      type="button"
                      aria-pressed={filter().has(tag)}
                      onClick={() => toggleTag(tag)}
                      class={cn(
                        "w-full px-2.5 py-1.5 rounded text-sm",
                        "flex gap-2 items-center whitespace-nowrap sm:whitespace-normal",
                        "bg-black/5 dark:bg-white/10 text-black/80 dark:text-white/85",
                        "hover:bg-black/10 hover:dark:bg-white/15",
                        "focus-visible:outline-2 focus-visible:outline-offset-2",
                        "transition-colors duration-200 ease-out",
                        filter().has(tag) && "bg-black/15 dark:bg-white/20 text-black dark:text-white font-semibold",
                      )}
                    >
                      <svg
                        aria-hidden="true"
                        class={cn(
                          "shrink-0 size-4 fill-black/70 dark:fill-white/75",
                          "transition-colors duration-200 ease-out",
                          filter().has(tag) && "fill-black dark:fill-white",
                        )}
                      >
                        <use
                          href={`/ui.svg#square`}
                          class={cn(!filter().has(tag) ? "block" : "hidden")}
                        />
                        <use
                          href={`/ui.svg#square-check`}
                          class={cn(filter().has(tag) ? "block" : "hidden")}
                        />
                      </svg>

                      <span class="truncate block min-w-0">
                        {tag}
                      </span>
                    </button>
                  </li>
                )}
              </For>
            </ul>
            <div
              aria-hidden="true"
              class="pointer-events-none absolute top-0 right-0 bottom-2 w-10 bg-linear-to-l from-white dark:from-black to-transparent sm:hidden"
            />
          </div>
          {orderedTags().length > DEFAULT_VISIBLE_TAGS && (
            <button
              type="button"
              onClick={() => setShowAllTags(!showAllTags())}
              class="mt-2.5 text-xs font-semibold text-black/75 dark:text-white/80 hover:text-black dark:hover:text-white underline underline-offset-4 decoration-black/30 dark:decoration-white/35 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {showAllTags()
                ? t("search.showLessTags")
                : t("search.showMoreTags", { count: orderedTags().length })}
            </button>
          )}
        </div>
      </div>
      <div class="col-span-3 sm:col-span-2 min-w-0">
        <div class="flex flex-col">
          <div class="flex justify-between items-center flex-row mb-3 gap-3">
            <div class="text-xs font-medium uppercase tracking-wide text-black/75 dark:text-white/80">
              {t("search.showing", {
                shown: collection().length,
                total: props.data.length,
                type: t(
                  props.entryType === "posts"
                    ? "entries.posts"
                    : "entries.projects",
                ),
              })}
            </div>
            <button
              type="button"
              onClick={toggleDescending}
              class="flex flex-row items-center gap-1 shrink-0 stroke-black/75 dark:stroke-white/80 text-black/80 dark:text-white/85 hover:text-black hover:dark:text-white focus-visible:outline-2 focus-visible:outline-offset-2 rounded px-1 py-0.5"
            >
              <div class="text-xs font-medium uppercase tracking-wide">
                {t(descending() ? "search.descending" : "search.ascending")}
              </div>
              <svg aria-hidden="true" class="size-4">
                <use href={`/ui.svg#sort-descending`} class={descending() ? "block" : "hidden"}></use>
                <use href={`/ui.svg#sort-ascending`} class={descending() ? "hidden" : "block"}></use>
              </svg>
            </button>
          </div>
          <ul class="flex flex-col gap-3">
            <For each={collection()}>
              {(entry) => (
                <li>
                  <ArrowCard entry={entry} lang={props.lang} />
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
    </div>
  )
}
