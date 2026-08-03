/**
 * Universal Image Error Handler for ShopZone.
 * Replaces broken external image URLs with a clean SVG data-URI placeholder
 * so that components never display broken browser image icons.
 */
export const DEFAULT_PRODUCT_PLACEHOLDER =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="none">
  <rect width="400" height="400" fill="#F8FAFC"/>
  <rect x="140" y="130" width="120" height="140" rx="16" fill="#E2E8F0"/>
  <path d="M170 130V110C170 93.4315 183.431 80 200 80C216.569 80 230 93.4315 230 110V130" stroke="#94A3B8" stroke-width="12" stroke-linecap="round"/>
  <circle cx="200" cy="185" r="20" fill="#94A3B8"/>
  <path d="M170 230C170 213.431 183.431 200 200 200C216.569 200 230 213.431 230 230" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>
</svg>
`);

export function handleImageError(event: Event, fallbackUrl = DEFAULT_PRODUCT_PLACEHOLDER): void {
  const img = event.target as HTMLImageElement;
  if (img && img.src !== fallbackUrl) {
    img.src = fallbackUrl;
  }
}
