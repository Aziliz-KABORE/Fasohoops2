export const CONSENT_TOKEN_PARAM = 'token';

type UrlLocation = Pick<Location, 'pathname' | 'search' | 'hash'>;
type ReplaceState = (state: unknown, unused: string, url?: string | URL | null) => void;

/** Lit le token du fragment (#token=...) ; la query string n'est jamais consultée. */
export function readConsentTokenFromFragment(hash: string): string | null {
  if (!hash.startsWith('#')) {
    return null;
  }

  const token = new URLSearchParams(hash.slice(1)).get(CONSENT_TOKEN_PARAM)?.trim();
  return token || null;
}

/**
 * Retire le token du fragment via history.replaceState en conservant chemin,
 * query string et éventuels autres paramètres du fragment.
 */
export function clearConsentTokenFromUrl(
  location: UrlLocation = window.location,
  replaceState: ReplaceState = (state, unused, url) => { window.history.replaceState(state, unused, url); },
): void {
  const params = new URLSearchParams(location.hash.startsWith('#') ? location.hash.slice(1) : '');
  if (!params.has(CONSENT_TOKEN_PARAM)) {
    return;
  }

  params.delete(CONSENT_TOKEN_PARAM);
  const remainingFragment = params.toString();
  replaceState(
    null,
    '',
    `${location.pathname}${location.search}${remainingFragment ? `#${remainingFragment}` : ''}`,
  );
}
