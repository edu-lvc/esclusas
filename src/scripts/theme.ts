/**
 * Progressive toggles between light and dark color schemes.
 *
 * By default the document has no `data-theme` attribute and follows the OS
 * `prefers-color-scheme` via CSS `color-scheme: light dark` and `light-dark()`.
 * Clicking the toggle overrides `html[data-theme]` to the opposite effective
 * scheme and persists that choice in localStorage (zero cookies, zero inline
 * styles, zero DOM XSS sinks).
 */

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'esclusas-theme';
const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';

function isTheme(value: string | null | undefined): value is Theme {
  return value === 'light' || value === 'dark';
}

function readStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors in restricted browsing contexts; the toggle still works in-memory.
  }
}

function getEffectiveTheme(root: HTMLElement, mediaQuery: MediaQueryList): Theme {
  const explicit = root.dataset.theme;
  if (isTheme(explicit)) return explicit;
  return mediaQuery.matches ? 'dark' : 'light';
}

function syncButton(button: HTMLButtonElement, effectiveTheme: Theme): void {
  const isDark = effectiveTheme === 'dark';
  button.setAttribute('aria-pressed', String(isDark));
  button.setAttribute('title', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
}

function initThemeToggle(): void {
  // One at the foot of the panel, and one in the bar of a narrow window.
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');

  const root = document.documentElement;
  const mediaQuery = window.matchMedia(DARK_MEDIA_QUERY);
  const sync = (): void => {
    for (const button of buttons) syncButton(button, getEffectiveTheme(root, mediaQuery));
  };

  const stored = readStoredTheme();
  if (stored) {
    root.dataset.theme = stored;
  }
  sync();

  const toggle = (): void => {
    const next: Theme = getEffectiveTheme(root, mediaQuery) === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    writeStoredTheme(next);
    sync();
  };
  for (const button of buttons) button.addEventListener('click', toggle);

  mediaQuery.addEventListener('change', () => {
    if (!isTheme(root.dataset.theme)) sync();
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    const updated = readStoredTheme();
    if (updated) {
      root.dataset.theme = updated;
    } else {
      delete root.dataset.theme;
    }
    sync();
  });
}

initThemeToggle();
