/**
 * The visitor's own list of entities on /mis-entidades/.
 *
 * Every incident is already in the page: this script only shows the ones of the
 * chosen entities. The choice stays in localStorage and never leaves the browser
 * (zero cookies, zero network requests, zero DOM XSS sinks).
 */

const LIST_KEY = 'esclusas-mis-entidades';

/** The stored ids, or none when the value is missing, damaged, or not readable. */
function readStoredIds(): Set<string> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(LIST_KEY) ?? '[]');
    return new Set(Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

function writeStoredIds(ids: readonly string[]): void {
  try {
    if (ids.length > 0) localStorage.setItem(LIST_KEY, JSON.stringify(ids));
    else localStorage.removeItem(LIST_KEY);
  } catch {
    // Storage can be blocked. The list still works until the page closes.
  }
}

const listOf = (value: string | undefined): string[] => (value ? value.split(' ') : []);

function initMyEntities(): void {
  const root = document.querySelector<HTMLElement>('[data-my-entities]');
  const status = root?.querySelector<HTMLElement>('[data-my-status]');
  const clear = root?.querySelector<HTMLButtonElement>('[data-my-clear]');
  const results = root?.querySelector<HTMLElement>('[data-my-results]');
  const exposed = root?.querySelector<HTMLElement>('[data-my-exposed]');
  if (!root || !status || !clear || !results || !exposed) return;

  const boxes = [...root.querySelectorAll<HTMLInputElement>('[data-my-entity]')];
  const rows = [...results.querySelectorAll<HTMLElement>('[data-incident-row]')];
  const years = [...results.querySelectorAll<HTMLElement>('[data-year-group]')];
  const categories = [...exposed.querySelectorAll<HTMLElement>('[data-category]')];

  const render = (): void => {
    const chosen = boxes.filter((box) => box.checked);
    const incidents = new Set(chosen.flatMap((box) => listOf(box.dataset.incidents)));
    const data = new Set(chosen.flatMap((box) => listOf(box.dataset.exposed)));

    for (const row of rows) row.hidden = !incidents.has(row.dataset.id ?? '');
    for (const year of years) year.hidden = !year.querySelector('[data-incident-row]:not([hidden])');
    for (const category of categories) category.hidden = !data.has(category.dataset.category ?? '');
    results.hidden = incidents.size === 0;
    exposed.hidden = data.size === 0;
    clear.disabled = chosen.length === 0;

    if (chosen.length === 0) {
      status.textContent = 'Aún no ha marcado ninguna entidad.';
      return;
    }
    const entityCount = chosen.length === 1 ? '1 entidad marcada' : `${chosen.length} entidades marcadas`;
    const incidentCount =
      incidents.size === 0
        ? 'sin incidentes documentados'
        : incidents.size === 1
          ? '1 incidente documentado'
          : `${incidents.size} incidentes documentados`;
    status.textContent = `${entityCount}, ${incidentCount}.`;
  };

  const restore = (): void => {
    const stored = readStoredIds();
    for (const box of boxes) box.checked = stored.has(box.value);
    render();
  };

  const save = (): void => {
    writeStoredIds(boxes.filter((box) => box.checked).map((box) => box.value));
    render();
  };

  for (const box of boxes) box.addEventListener('change', save);
  clear.addEventListener('click', () => {
    for (const box of boxes) box.checked = false;
    save();
    // The button is now disabled: keep the keyboard position inside the list.
    boxes[0]?.focus();
  });
  // Another tab changed the list.
  window.addEventListener('storage', (event) => {
    if (event.key === LIST_KEY || event.key === null) restore();
  });
  // The browser may bring the page back with old checkboxes.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) restore();
  });

  restore();
}

initMyEntities();
