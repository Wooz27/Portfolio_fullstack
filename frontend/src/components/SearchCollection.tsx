import { createEffect, createSignal, For, onMount } from "solid-js"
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

export default function SearchCollection(props: Props) {
  const [query, setQuery] = createSignal("")
  const [filter, setFilter] = createSignal(new Set<string>())
  const [collection, setCollection] = createSignal<Entry[]>([])
  const [descending, setDescending] = createSignal(false)

  const fuse = new Fuse(props.data, {
    keys: ["slug", "data.title", "data.summary", "data.tags", "data.stack"],
    includeMatches: true,
    minMatchCharLength: 2,
    threshold: 0.4,
  })

  createEffect(() => {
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

    setCollection(reversed ? [...filtered].reverse() : filtered)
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
        <div class="sticky top-24 mt-7">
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
          <div class="relative flex flex-row justify-between w-full">
            <p class="text-sm font-semibold uppercase my-4 text-black dark:text-white">
              {t("search.tags")}
            </p>
            {filter().size > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                aria-label={t("search.clear")}
                class="absolute flex justify-center items-center h-full w-10 right-0 top-0 stroke-neutral-400 dark:stroke-neutral-500 hover:stroke-neutral-600 hover:dark:stroke-neutral-300"
              >
                <svg aria-hidden="true" class="size-5">
                  <use href={`/ui.svg#x`} />
                </svg>
              </button>
            )}
          </div>
          <ul class="flex flex-nowrap overflow-x-auto pb-2 sm:flex-col sm:flex-wrap sm:overflow-visible sm:pb-0 gap-1.5">
            <For each={props.tags}>
              {(tag) => (
                <li class="shrink-0 sm:w-full">
                  <button
                    type="button"
                    onClick={() => toggleTag(tag)}
                    class={cn(
                      "w-full px-2 py-1 rounded",
                      "flex gap-2 items-center whitespace-nowrap sm:whitespace-normal",
                      "bg-black/5 dark:bg-white/10",
                      "hover:bg-black/10 hover:dark:bg-white/15",
                      "transition-colors duration-300 ease-in-out",
                      filter().has(tag) && "text-black dark:text-white",
                    )}
                  >
                    <svg
                      aria-hidden="true"
                      class={cn(
                        "shrink-0 size-5 fill-black/50 dark:fill-white/50",
                        "transition-colors duration-300 ease-in-out",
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

                    <span class="truncate block min-w-0 pt-[2px]">
                      {tag}
                    </span>
                  </button>
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
      <div class="col-span-3 sm:col-span-2 min-w-0">
        <div class="flex flex-col">
          <div class="flex justify-between flex-row mb-2 gap-3">
            <div class="text-sm uppercase">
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
              class="flex flex-row gap-1 shrink-0 stroke-neutral-500 dark:stroke-neutral-400 text-neutral-600 dark:text-neutral-300 hover:text-black hover:dark:text-white"
            >
              <div class="text-sm uppercase">
                {t(descending() ? "search.descending" : "search.ascending")}
              </div>
              <svg aria-hidden="true" class="size-5 left-2 top-[0.45rem]">
                <use href={`/ui.svg#sort-descending`} class={descending() ? "block" : "hidden"}></use>
                <use href={`/ui.svg#sort-ascending`} class={descending() ? "hidden" : "block"}></use>
              </svg>
            </button>
          </div>
          <ul class="flex flex-col gap-3">
            {collection().map((entry) => (
              <li>
                <ArrowCard entry={entry} lang={props.lang} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
