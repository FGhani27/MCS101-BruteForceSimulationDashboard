export const CHARSET_LOWER = 'abcdefghijklmnopqrstuvwxyz'
export const CHARSET_LOWER_NUM = CHARSET_LOWER + '0123456789'

export function getCharset(id) {
  return id === 'lower' ? CHARSET_LOWER : CHARSET_LOWER_NUM
}

export function indexToCandidate(index, charset) {
  const base = charset.length
  if (base === 0) return ''
  let n = index
  const digits = []
  do {
    digits.push(n % base)
    n = Math.floor(n / base) - 1
  } while (n >= 0)
  return digits
    .reverse()
    .map((d) => charset[d])
    .join('')
}

export function passwordToIndex(password, charset) {
  const base = charset.length
  let n = 0
  for (const ch of password) {
    const pos = charset.indexOf(ch)
    if (pos < 0) return -1
    n = n * base + (pos + 1)
  }
  return n - 1
}

export function isValidDemoPassword(pw) {
  return /^[a-z]{1,8}$/.test(pw)
}

export function runBatch(startIndex, batch, charset, maxIndex) {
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

export function searchPasswordBatch(password, charset, startFrom, batch) {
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