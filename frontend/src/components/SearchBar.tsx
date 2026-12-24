type Props = {
  onSearchInput: (e: Event) => void
  query: () => string
  setQuery: (value: string) => void
  placeholderText: string
  clearLabel: string
}

export default function SearchBar(props: Props) {
  return (
    <div class="relative">
      <svg aria-hidden="true" class="absolute size-6 left-2 top-[0.45rem] stroke-neutral-400 dark:stroke-neutral-500 pointer-events-none">
        <use href={`/ui.svg#search`} />
      </svg>
      <input
        name="search"
        type="search"
        value={props.query()}
        onInput={props.onSearchInput}
        autocomplete="off"
        spellcheck={false}
        placeholder={props.placeholderText}
        class="w-full px-10 py-1.5 rounded outline-hidden placeholder-neutral-500 dark:placeholder-neutral-400 text-black dark:text-white bg-black/5 dark:bg-white/10 hover:bg-black/10 hover:dark:bg-white/15 focus:bg-black/10 focus:dark:bg-white/15 border border-black/10 dark:border-white/10 focus:border-black/40 focus:dark:border-white/40"
      />
      {props.query().length > 0 && (
        <button
          type="button"
          aria-label={props.clearLabel}
          onClick={() => props.setQuery("")}
          class="absolute flex justify-center items-center h-full w-10 right-0 top-0 stroke-neutral-400 dark:stroke-neutral-500 hover:stroke-neutral-600 hover:dark:stroke-neutral-300"
        >
          <svg aria-hidden="true" class="size-5">
            <use href={`/ui.svg#x`} />
          </svg>
        </button>
      )}
    </div>
  )
}
