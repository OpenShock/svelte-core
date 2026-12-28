/** Svelte does not filter `javascript:` URLs, so links built from data are checked here. */
export function isSafeHref(href: string): boolean {
  try {
    const { protocol } = new URL(href, 'https://relative.invalid');
    return ['http:', 'https:', 'mailto:'].includes(protocol);
  } catch {
    return false;
  }
}
