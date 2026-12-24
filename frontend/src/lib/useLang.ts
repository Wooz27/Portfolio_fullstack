import { createSignal, onCleanup, onMount } from "solid-js"
import type { Lang } from "@i18n"

function currentLang(): Lang {
  if (typeof window === "undefined") return "en"
  try {
    if (localStorage.getItem("lang") === "es") return "es"
  } catch (_) {}
  if (document.documentElement.lang === "es") return "es"
  return "en"
}

export function createLang() {
  const [lang, setLang] = createSignal<Lang>(currentLang())

  onMount(() => {
    const sync = () => setLang(currentLang())
    sync()
    window.addEventListener("languagechange", sync)
    onCleanup(() => window.removeEventListener("languagechange", sync))
  })

  return lang
}
