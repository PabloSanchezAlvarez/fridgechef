// Input validation (OWASP A05 Injection).
// Only letters, spaces and hyphens are kept, and the length is limited.
// React also escapes all text it shows, so typed code is never executed.

export function cleanIngredient(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-zÀ-ſ\s-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40)
}
