// Lightweight, reversible obfuscation so a raw phone number never appears as
// plain text in the rendered HTML, in an href attribute, or as a static
// "wa.me/..." string in the page source. This is NOT cryptographic security
// — its only job is to defeat simple regex/text scrapers that crawl static
// markup looking for digit patterns or WhatsApp links. The actual number is
// only ever reconstructed inside a click handler, in memory, in the browser.
//
// Uses btoa/atob (global in browsers and in Node 18+, which Next.js 14
// requires), so this file works unmodified in both Server and Client
// Components.

const SHIFT = 5

export function obfuscatePhone(digits: string): string {
  const shifted = digits
    .split('')
    .map((ch) => String.fromCharCode(ch.charCodeAt(0) + SHIFT))
    .join('')
  return btoa(shifted)
}

export function deobfuscatePhone(token: string): string {
  const shifted = atob(token)
  return shifted
    .split('')
    .map((ch) => String.fromCharCode(ch.charCodeAt(0) - SHIFT))
    .join('')
}
