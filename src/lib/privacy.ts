import digests from './restricted-digests.json'

const prefix = 'apexline-content-check/v1:'
const cache = new Map<string, Promise<string>>()

type DigestGroups = Record<string, string[]>

function hash(value: string) {
  let existing = cache.get(value)
  if (!existing) {
    if (cache.size >= 8192) cache.clear()
    existing = crypto.subtle.digest('SHA-256', new TextEncoder().encode(prefix + value)).then((buffer) =>
      Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join(''),
    )
    cache.set(value, existing)
  }
  return existing
}

function candidates(words: string[], groups: DigestGroups, substrings: boolean) {
  const items = new Map<string, string[]>()
  for (const [length, values] of Object.entries(groups)) {
    const size = Number(length)
    for (const word of words) {
      if (!substrings) {
        if (word.length === size) items.set(word, values)
        continue
      }
      for (let offset = 0; offset + size <= word.length; offset++) {
        items.set(word.slice(offset, offset + size), values)
      }
    }
  }
  return items
}

/** 匿名化检查输入与导出，产物只携带摘要。检查不可用时阻止导出。 */
export async function hasRestrictedText(...values: string[]) {
  if (!globalThis.crypto?.subtle) return true
  const source = values.join('\n').normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g, '').toLowerCase()
  const probes = [
    candidates(source.match(/\b[a-z0-9]+\b/g) ?? [], digests.word, false),
    candidates(source.match(/[a-z0-9-]+/g) ?? [], digests.partial, true),
    candidates(source.match(/\p{Script=Han}+/gu) ?? [], digests.han, true),
  ]
  try {
    for (const group of probes) {
      const hits = await Promise.all(Array.from(group, async ([value, allowed]) => allowed.includes(await hash(value))))
      if (hits.some(Boolean)) return true
    }
    return false
  } catch {
    return true
  }
}
