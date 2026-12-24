import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "astro/config"
import { loadEnv } from "vite"
import mdx from "@astrojs/mdx"
import node from "@astrojs/node"
import sitemap from "@astrojs/sitemap"
import solidJs from "@astrojs/solid-js"
import tailwindcss from "@tailwindcss/vite"

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const mode = process.env.NODE_ENV === "production" ? "production" : "development"
const fileEnv = loadEnv(mode, rootDir, "")

const frontendPort = Number(
  process.env.FRONTEND_PORT || fileEnv.FRONTEND_PORT || 4321,
)
const frontendHost =
  process.env.FRONTEND_HOST || fileEnv.FRONTEND_HOST || "0.0.0.0"
const defaultSiteUrl = "https://portfolio.casatos.online"
const siteUrl =
  process.env.SITE_URL ||
  fileEnv.SITE_URL ||
  process.env.PUBLIC_SITE_URL ||
  fileEnv.PUBLIC_SITE_URL ||
  defaultSiteUrl

// https://astro.build/config
export default defineConfig({
  site: siteUrl,
  output: "server",
  adapter: node({ mode: "standalone" }),
  redirects: {
    "/experience": "/work/",
    "/es/experience": "/es/work/",
  },
  server: {
    port: frontendPort,
    host: frontendHost,
  },
  integrations: [mdx(), sitemap(), solidJs()],
  vite: {
    envDir: rootDir,
    plugins: [tailwindcss()],
  },
})
