export const deepLinkEvent = "opencode:deep-link"

const scheme = "opencode://"

const parseLink = (input: string) => {
  if (!input.startsWith(scheme)) return
  const path = input.slice(scheme.length)
  const index = path.search(/[/?#]/)
  const host = index === -1 ? path : path.slice(0, index)
  if (!host) return
  const query = input.indexOf("?")
  const hash = query === -1 ? -1 : input.indexOf("#", query)
  return {
    host,
    search: new URLSearchParams(query === -1 ? "" : input.slice(query + 1, hash === -1 ? undefined : hash)),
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
