/** One state of a Symbol shape: the picture it shows. */
export interface SymbolState {
  name: string;
  /** Image address: http(s), a data URL or an asset path of the app. */
  source: string;
  blink: boolean;
}

/** A pump drawn as SVG in the colour of a state. */
function pump(colour: string, label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">`
    + `<rect x="14" y="84" width="72" height="10" fill="#555555"/>`
    + `<rect x="50" y="14" width="42" height="22" fill="${colour}" stroke="#222222" stroke-width="3"/>`
    + `<circle cx="46" cy="52" r="34" fill="${colour}" stroke="#222222" stroke-width="4"/>`
    + `<path d="M34 34 L68 52 L34 70 Z" fill="#ffffff"/>`
    + `<text x="50" y="12" font-family="Arial" font-size="12" text-anchor="middle" fill="#222222">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** The states a new Symbol starts with: value 0, 1 and 2 of its tag. */
export function defaultSymbolStates(): SymbolState[] {
  return [
    { name: 'Off', source: pump('#9a9a9a', 'Off'), blink: false },
    { name: 'On', source: pump('#2e8b3d', 'On'), blink: false },
    { name: 'Fault', source: pump('#c62828', 'Fault'), blink: true }
  ];
}

/** The list with "count" states (1 to 20): the ones there are are kept, new ones copy the last picture. */
export function resizeSymbolStates(states: SymbolState[], count: number): SymbolState[] {
  const wanted = Math.max(1, Math.min(20, Math.round(Number(count) || 1)));
  const last = states[states.length - 1] ?? { name: '', source: '', blink: false };
  return Array.from({ length: wanted }, (_, i) => ({ ...(states[i] ?? { ...last, name: `State${i}` }) }));
}
