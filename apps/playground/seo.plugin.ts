import fs from "node:fs"
import path from "node:path"
import type { Plugin } from "vite"
import { pages, SITE_URL, type PageSeo } from "./src/config/seo.ts"

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

const render = (template: string, page: PageSeo) => {
  const url = SITE_URL + page.path
  const image = `${SITE_URL}/og/${page.card}.png`
  const values: Record<string, string> = {
    description: page.description,
    robots: page.index === false ? "noindex, nofollow" : "index, follow",
    "og:url": url,
    "og:title": page.title,
    "og:description": page.description,
    "og:image": image,
    "og:image:alt": page.title,
    "twitter:title": page.title,
    "twitter:description": page.description,
    "twitter:image": image,
    "twitter:image:alt": page.title,
  }

  let html = template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(page.title)}</title>`)
    .replace(/(<link\s+rel="canonical"\s+href=")[^"]*/, (_, start) => start + url)

  for (const [key, value] of Object.entries(values)) {
    const tag = new RegExp(`(<meta\\s+(?:name|property)="${key}"\\s+content=")[^"]*`)
    if (!tag.test(html)) throw new Error(`index.html is missing the "${key}" meta tag`)
    html = html.replace(tag, (_, start) => start + escape(value))
  }
  return html
}

// Social crawlers don't run JavaScript, so each route needs its own HTML file.
export default function seo(): Plugin {
  let outDir = ""
  return {
    name: "bsdk-seo",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const template = fs.readFileSync(path.join(outDir, "index.html"), "utf8")
      for (const page of pages) {
        const file = path.join(outDir, page.path === "/" ? "index.html" : `${page.path.slice(1)}.html`)
        fs.mkdirSync(path.dirname(file), { recursive: true })
        fs.writeFileSync(file, render(template, page))
      }

      const urls = pages
        .filter((page) => page.index !== false)
        .map((page) => `  <url><loc>${SITE_URL}${page.path}</loc></url>`)
        .join("\n")
      fs.writeFileSync(
        path.join(outDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      )
    },
  }
}
