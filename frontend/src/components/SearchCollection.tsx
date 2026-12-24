import { createEffect, createSignal, For, onMount } from "solid-js"
import Fuse from "fuse.js"
import ArrowCard from "@components/ArrowCard"
import { cn } from "@lib/utils"
import SearchBar from "@components/SearchBar"
import type { Entry } from "@lib/api"
import { createLang } from "@lib/useLang"
import { translate } from "@i18n"

type Props = {
  entryType: "posts" | "projects"
  tags: string[]
  data: Entry[]
}

export default function SearchCollection(props: Props) {
  const lang = createLang()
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

  return (
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <div class="col-span-3 sm:col-span-1">
        <div class="sticky top-24 mt-7">
          <SearchBar
            onSearchInput={onSearchInput}
            query={query}
            setQuery={setQuery}
            placeholderText={translate(
              lang(),
              props.entryType === "posts" ? "search.searchPosts" : "search.searchProjects",
            )}
          />
          <div class="relative flex flex-row justify-between w-full">
            <p class="text-sm font-semibold uppercase my-4 text-black dark:text-white">
              {translate(lang(), "search.tags")}
            </p>
            {filter().size > 0 && (
              <button
                onClick={clearFilters}
                class="absolute flex justify-center items-center h-full w-10 right-0 top-0 stroke-neutral-400 dark:stroke-neutral-500 hover:stroke-neutral-600 hover:dark:stroke-neutral-300"
              >
                <svg class="size-5">
                  <use href={`/ui.svg#x`} />
                </svg>
              </button>
            )}
          </div>
          <ul class="flex flex-wrap sm:flex-col gap-1.5">
            <For each={props.tags}>
              {(tag) => (
                <li class="sm:w-full">
                  <button
                    onClick={() => toggleTag(tag)}
                    class={cn(
                      "w-full px-2 py-1 rounded",
                      "flex gap-2 items-center",
                      "bg-black/5 dark:bg-white/10",
                      "hover:bg-black/10 hover:dark:bg-white/15",
                      "transition-colors duration-300 ease-in-out",
                      filter().has(tag) && "text-black dark:text-white",
                    )}
                  >
                    <svg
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
      <div class="col-span-3 sm:col-span-2">
        <div class="flex flex-col">
          <div class="flex justify-between flex-row mb-2">
            <div class="text-sm uppercase">
              {translate(lang(), "search.showing", {
                shown: collection().length,
                total: props.data.length,
                type: translate(lang(), props.entryType === "posts" ? "entries.posts" : "entries.projects"),
              })}
            </div>
            <button
              onClick={toggleDescending}
              class="flex flex-row gap-1 stroke-neutral-400 dark:stroke-neutral-500 hover:stroke-neutral-600 hover:dark:stroke-neutral-300 text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 hover:dark:text-neutral-300"
            >
              <div class="text-sm uppercase">
                {translate(lang(), descending() ? "search.descending" : "search.ascending")}
              </div>
              <svg class="size-5 left-2 top-[0.45rem]">
                <use href={`/ui.svg#sort-descending`} class={descending() ? "block" : "hidden"}></use>
                <use href={`/ui.svg#sort-ascending`} class={descending() ? "hidden" : "block"}></use>
              </svg>
            </button>
          </div>
          <ul class="flex flex-col gap-3">
            {collection().map((entry) => (
              <li>
                <ArrowCard entry={entry} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
