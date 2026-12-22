import { useEffect } from "react"
import { useLocation } from "react-router-dom"

import { pages, SITE_URL } from "@/config/seo"

const setContent = (selector: string, value: string) =>
  document.querySelector(selector)?.setAttribute("content", value)

/** Keeps the tab title and search tags right during client-side navigation. */
const PageMeta = () => {
  const { pathname } = useLocation()

  useEffect(() => {
    const path = pathname.replace(/(.)\/$/, "$1")
    const page = pages.find((item) => item.path === path)

    document.title = page?.title ?? "Page not found — BSDK"
    setContent('meta[name="description"]', page?.description ?? "This page doesn't exist.")
    setContent('meta[name="robots"]', !page || page.index === false ? "noindex, nofollow" : "index, follow")
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", SITE_URL + path)
  }, [pathname])

  return null
}

export default PageMeta
