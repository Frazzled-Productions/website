/**
 * JSON for a `<script type="application/ld+json">` element. `<` is written as an escape, so text
 * such as `</script>` in the data cannot close the element; parsers read the same value back.
 */
export function serialiseJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
