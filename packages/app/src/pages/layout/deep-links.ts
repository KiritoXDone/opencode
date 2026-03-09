export const deepLinkEvent = "opencode:deep-link"

const scheme = "opencode://"

const parseLink = (input: string) => {
  if (!input.startsWith(scheme)) return
  const path = input.slice(scheme.length)
  const sep = path.search(/[/?#]/)
  const host = sep === -1 ? path : path.slice(0, sep)
  if (!host) return
  const q = input.indexOf("?")
  const h = q === -1 ? -1 : input.indexOf("#", q)
  return {
    host,
    search: new URLSearchParams(q === -1 ? "" : input.slice(q + 1, h === -1 ? undefined : h)),
  }
}

export const parseDeepLink = (input: string) => {
  const link = parseLink(input)
  if (!link) return
  if (link.host !== "open-project") return
  const directory = link.search.get("directory")
  if (!directory) return
  return directory
}

export const parseNewSessionDeepLink = (input: string) => {
  const link = parseLink(input)
  if (!link) return
  if (link.host !== "new-session") return
  const directory = link.search.get("directory")
  if (!directory) return
  const prompt = link.search.get("prompt") || undefined
  if (!prompt) return { directory }
  return { directory, prompt }
}

export const collectOpenProjectDeepLinks = (urls: string[]) =>
  urls.map(parseDeepLink).filter((directory): directory is string => !!directory)

export const collectNewSessionDeepLinks = (urls: string[]) =>
  urls.map(parseNewSessionDeepLink).filter((link): link is { directory: string; prompt?: string } => !!link)

type OpenCodeWindow = Window & {
  __OPENCODE__?: {
    deepLinks?: string[]
  }
}

export const drainPendingDeepLinks = (target: OpenCodeWindow) => {
  const pending = target.__OPENCODE__?.deepLinks ?? []
  if (pending.length === 0) return []
  if (target.__OPENCODE__) target.__OPENCODE__.deepLinks = []
  return pending
}
