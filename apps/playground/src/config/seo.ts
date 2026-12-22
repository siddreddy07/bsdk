// Single source for page metadata. Read by vite.config.ts (static HTML per route,
// for X / WhatsApp / search crawlers), by the app (tab title on navigation) and by
// scripts/generate-brand-assets.mjs (share cards). Keep this file import-free.

export const SITE_URL = "https://bsdk.siddharthreddy627.workers.dev"

export type PageSeo = {
  path: string
  /** File name of the share card in public/og/ */
  card: string
  title: string
  description: string
  headline: string
  label: string
  /** false keeps the page out of the sitemap and search results */
  index?: boolean
}

export const pages: PageSeo[] = [
  {
    path: "/",
    card: "home",
    title: "BSDK — The Chat SDK for AI-native websites",
    description: "Add AI chat to your website. Create a bot, upload its docs and embed it, with your own model and provider.",
    headline: "The Chat SDK for AI-native websites",
    label: "BSDK",
  },
  {
    path: "/try",
    card: "try",
    title: "Try it out — BSDK",
    description: "Paste any URL or upload a file and see what BSDK can read from it.",
    headline: "See what BSDK can read from any URL",
    label: "Try it out",
  },
  {
    path: "/docs",
    card: "docs",
    title: "Documentation — BSDK",
    description: "The building blocks for adding an AI assistant to your website: chat UI, server runtime and knowledge.",
    headline: "Add an AI assistant to your website",
    label: "Docs",
  },
  {
    path: "/docs/installation",
    card: "installation",
    title: "Installation — BSDK Docs",
    description: "Add the BSDK packages to a new or existing project.",
    headline: "Install BSDK in your project",
    label: "Installation",
  },
  {
    path: "/docs/basic-setup",
    card: "quick-start",
    title: "Quick Start — BSDK Docs",
    description: "Get a working BSDK assistant in minutes.",
    headline: "A working assistant in minutes",
    label: "Quick Start",
  },
  {
    path: "/docs/bsdk-server",
    card: "server",
    title: "BSDK Server — BSDK Docs",
    description: "The backend runtime for BSDK chat: providers, knowledge and streaming responses.",
    headline: "The backend runtime for BSDK chat",
    label: "@bsdk/server",
  },
  {
    path: "/docs/bsdk-ui",
    card: "ui",
    title: "BSDK Chat — BSDK Docs",
    description: "An embeddable React chat widget for your website.",
    headline: "An embeddable chat widget for React",
    label: "@bsdk/ui",
  },
  {
    path: "/docs/providers",
    card: "providers",
    title: "AI Providers — BSDK Docs",
    description: "Configure the AI providers BSDK talks to.",
    headline: "Bring your own model and provider",
    label: "AI Providers",
  },
  {
    path: "/docs/knowledge-setup",
    card: "knowledge",
    title: "Knowledge — BSDK Docs",
    description: "Ground the assistant in your website's content.",
    headline: "Answers grounded in your content",
    label: "Knowledge",
  },
  {
    path: "/dashboard",
    card: "home",
    title: "Dashboard — BSDK",
    description: "Manage your BSDK bots and their knowledge.",
    headline: "",
    label: "",
    index: false,
  },
  {
    path: "/about",
    card: "home",
    title: "About — BSDK",
    description: "About BSDK.",
    headline: "",
    label: "",
    index: false,
  },
  {
    path: "/help",
    card: "home",
    title: "Help — BSDK",
    description: "Help with BSDK.",
    headline: "",
    label: "",
    index: false,
  },
]
