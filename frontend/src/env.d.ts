/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_BRAND_LABEL?: string
  readonly PUBLIC_API_URL?: string
  readonly PUBLIC_BACKEND_PORT?: string
  readonly PUBLIC_SITE_URL?: string
  readonly PUBLIC_SITE_TITLE?: string
  readonly PUBLIC_SITE_DESCRIPTION?: string
  readonly PUBLIC_SITE_AUTHOR?: string
  readonly PUBLIC_EMAIL?: string
  readonly PUBLIC_EMAIL_LABEL?: string
  readonly PUBLIC_GITHUB_URL?: string
  readonly PUBLIC_GITHUB_USER?: string
  readonly PUBLIC_LINKEDIN_URL?: string
  readonly PUBLIC_LINKEDIN_USER?: string
  readonly PUBLIC_FACEBOOK_URL?: string
  readonly PUBLIC_FACEBOOK_USER?: string
  readonly PUBLIC_LOCATION?: string
  readonly PUBLIC_PHONE?: string
  readonly SITE_URL?: string
  readonly FRONTEND_PORT?: string
  readonly FRONTEND_HOST?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
