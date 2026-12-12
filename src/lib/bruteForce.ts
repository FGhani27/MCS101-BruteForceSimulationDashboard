export const CHARSET_LOWER = 'abcdefghijklmnopqrstuvwxyz'
export const CHARSET_LOWER_NUM = CHARSET_LOWER + '0123456789'

export type CharsetId = 'lower' | 'lowerNum'

export function getCharset(id: CharsetId): string {
  return id === 'lower' ? CHARSET_LOWER : CHARSET_LOWER_NUM
}

/** Map 0-based index to odometer string over charset (fixed width for display optional). */
export function indexToCandidate(index: number, charset: string): string {
  const base = charset.length
  if (base === 0) return ''
  let n = index
  const digits: number[] = []
  do {
    digits.push(n % base)
    n = Math.floor(n / base) - 1
  } while (n >= 0)
  return digits
    .reverse()
    .map((d) => charset[d])
    .join('')
}

/** 0-based index matching indexToCandidate (Excel-style: a, b, …, z, aa, …). */
export function passwordToIndex(password: string, charset: string): number {
  const base = charset.length
  let n = 0
  for (const ch of password) {
    const pos = charset.indexOf(ch)
    if (pos < 0) return -1
    n = n * base + (pos + 1)
  }
  return n - 1
}

export function isValidDemoPassword(pw: string): boolean {
  return /^[a-z]{1,8}$/.test(pw)
}

/** Process up to `batch` attempts starting at `startIndex`; returns new index and last candidate. */
export function runBatch(
  startIndex: number,
  batch: number,
  charset: string,
  maxIndex: number
): { nextIndex: number; lastCandidate: string; done: boolean } {
  let i = startIndex
  const end = Math.min(startIndex + batch, maxIndex)
  let lastCandidate = ''
  for (; i < end; i++) {
    lastCandidate = indexToCandidate(i, charset)
  }
  return {
    nextIndex: i,
    lastCandidate,
    done: i >= maxIndex,
  }
}

/** One batch of search; call repeatedly from animation frame. */
export function searchPasswordBatch(
  password: string,
  charset: string,
  startFrom: number,
  batch: number
):
  | { state: 'found'; attempts: number; lastCandidate: string }
  | { state: 'exhausted'; attempts: number; lastCandidate: string }
  | { state: 'running'; attempts: number; lastCandidate: string } {
  const target = password
  const end = startFrom + batch
  for (let i = startFrom; i < end; i++) {
    const cand = indexToCandidate(i, charset)
    if (cand === target) {
      return { state: 'found', attempts: i + 1, lastCandidate: cand }
    }
    if (
      (cand.length === target.length && cand > target) ||
      cand.length > target.length
    ) {
      return { state: 'exhausted', attempts: i + 1, lastCandidate: cand }
    }
  }
  const last = indexToCandidate(end - 1, charset)
  return { state: 'running', attempts: end, lastCandidate: last }
}