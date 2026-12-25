import type { Site, Links, Socials } from "@types"
import profile from "@data/profile.json"

const env = import.meta.env

export const SITE: Site = {
  TITLE: env.PUBLIC_SITE_TITLE || profile.shortName,
  DESCRIPTION:
    env.PUBLIC_SITE_DESCRIPTION ||
    profile.summary.es,
  AUTHOR: env.PUBLIC_SITE_AUTHOR || profile.name,
}

export const LINKS: Links = [
  { KEY: "nav.home", HREF: "/" },
  { KEY: "nav.work", HREF: "/work" },
  { KEY: "nav.blog", HREF: "/blog" },
  { KEY: "nav.projects", HREF: "/projects" },
  { KEY: "nav.contact", HREF: "/contact" },
]

export const BRAND_LABEL = env.PUBLIC_BRAND_LABEL || ""

export const CONTACT = {
  LOCATION: env.PUBLIC_LOCATION || profile.location.es,
  PHONE: env.PUBLIC_PHONE || profile.phone,
}

function buildSocials(): Socials {
  const items: Socials = []

  const email = env.PUBLIC_EMAIL || profile.email
  if (email) {
    items.push({
      NAME: env.PUBLIC_EMAIL_LABEL || "Email",
      ICON: "email",
      TEXT: email,
      HREF: `mailto:${email}`,
    })
  }

  const githubUrl = env.PUBLIC_GITHUB_URL || ""
  if (githubUrl) {
    items.push({
      NAME: "Github",
      ICON: "github",
      TEXT: env.PUBLIC_GITHUB_USER || githubUrl.replace(/^https?:\/\/github\.com\//, ""),
      HREF: githubUrl,
    })
  }

  const linkedinUrl = env.PUBLIC_LINKEDIN_URL || ""
  if (linkedinUrl) {
    items.push({
      NAME: "LinkedIn",
      ICON: "linkedin",
      TEXT: env.PUBLIC_LINKEDIN_USER || linkedinUrl.replace(/^https?:\/\/www\.linkedin\.com\/in\//, "").replace(/\/$/, ""),
      HREF: linkedinUrl,
    })
  }

  const facebookUrl = env.PUBLIC_FACEBOOK_URL || ""
  if (facebookUrl) {
    items.push({
      NAME: "Facebook",
      ICON: "facebook",
      TEXT: env.PUBLIC_FACEBOOK_USER || facebookUrl.replace(/^https?:\/\/(www\.)?facebook\.com\//, "").replace(/\/$/, ""),
      HREF: facebookUrl,
    })
  }

  return items
}

export const SOCIALS: Socials = buildSocials()
