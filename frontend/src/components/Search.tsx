import { createEffect, createSignal } from "solid-js"
import Fuse from "fuse.js"
import ArrowCard from "@components/ArrowCard"
import SearchBar from "@components/SearchBar"
import type { Entry } from "@lib/api"
import { createLang } from "@lib/useLang"
import { translate } from "@i18n"

type Props = {
  data: Entry[]
}

export default function Search(props: Props) {
  const lang = createLang()
  const [query, setQuery] = createSignal("")
  const [results, setResults] = createSignal<Entry[]>([])

  const fuse = new Fuse(props.data, {
    keys: ["slug", "data.title", "data.summary", "data.tags", "data.stack"],
    includeMatches: true,
    minMatchCharLength: 2,
    threshold: 0.4,
  })

  createEffect(() => {
    const value = query()
    if (value.length < 2) {
      setResults([])
    } else {
      setResults(fuse.search(value).map((result) => result.item))
    }
  })

  const onSearchInput = (e: Event) => {
    const target = e.target as HTMLInputElement
    setQuery(target.value)
  }

  return (
    <div class="flex flex-col">
      <SearchBar
        onSearchInput={onSearchInput}
        query={query}
        setQuery={setQuery}
        placeholderText={translate(lang(), "search.placeholder")}
      />

      {query().length >= 2 && results().length >= 1 && (
        <div class="mt-12">
          <div class="text-sm uppercase mb-2">
            {translate(lang(), "search.results", {
              count: results().length,
              query: query(),
            })}
          </div>
          <ul class="flex flex-col gap-3">
            {results().map((result) => (
              <li>
                <ArrowCard entry={result} pill={true} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
