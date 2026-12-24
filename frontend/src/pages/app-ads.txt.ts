import type { APIRoute } from "astro"
import { API_URL } from "@lib/api"

export const GET: APIRoute = async () => {
  let content = ""
  try {
    const response = await fetch(`${API_URL}/app-ads.txt`, {
      headers: { Accept: "text/plain" },
    })
    if (response.ok) {
      content = await response.text()
    }
  } catch {
    // Fallback to empty text if API is unreachable during build
  }

  return new Response(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  })
}
