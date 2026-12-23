// Shared by the alarm and event summary components: turns the alarms of the server into the rows of the grid.

export interface SummaryRow {
  ALARM_ID: string;
  priority: string;          // Urgent / High / Medium / Low / Event
  severity: number;
  stateText: string;         // "In Alarm, Unacked" ...
  stateKind: "inAlarmUnack" | "inAlarmAck" | "normalUnack" | "normalAck" | "event" | "normalEvent";
  eventTime: string;
  inAlarmTime: string;
  acknowledgeTime: string;
  outOfAlarmTime: string;
  area: string;
  serverName: string;
  group: string;
  alarmName: string;
  alarmShortName: string;
  conditionName: string;
  message: string;
  currentValue: string;
  limitValueExceeded: string;
  tag1: string; tag2: string; tag3: string; tag4: string;
  alarmCount: number;
  alarmClass: string;
  eventCategory: string;
  /** Log Viewer only: who acknowledged, on which computer, with which comment. */
  userName: string;
  computer: string;
  userComment: string;
}

const SEVERITY_OF_NAME: Record<string, number> = { critical: 900, high: 600, medium: 400, low: 100, info: 1 };

/** Urgent 751-1000, High 501-750, Medium 251-500, Low 1-250 (the usual alarm priority ranges). */
export function priorityOf(severity: number): string {
  return severity > 750 ? "Urgent" : severity > 500 ? "High" : severity > 250 ? "Medium" : "Low";
}

export function summaryRowOf(a: any): SummaryRow {
  const severity = Number.isFinite(Number(a?.severity_value)) ? Number(a.severity_value) : (SEVERITY_OF_NAME[String(a?.severity ?? "").toLowerCase()] ?? 1);
  const active = a?.active !== false;
  const acked = !!a?.acknowledged;
  const name = String(a?.browse_name ?? a?.display_name ?? a?.tag_name ?? "");
  const kind = active ? (acked ? "inAlarmAck" : "inAlarmUnack") : (acked ? "normalAck" : "normalUnack");
  const time = String(a?.timestamp ?? "");
  return {
    ALARM_ID: String(a?.id ?? ""),
    priority: priorityOf(severity),
    severity,
    stateText: `${active ? "In Alarm" : "Normal"}, ${acked ? "Acked" : "Unacked"}`,
    stateKind: kind,
    eventTime: time,
    inAlarmTime: String(a?.in_alarm_time ?? time),
    acknowledgeTime: acked ? String(a?.acknowledge_time ?? time) : "",
    outOfAlarmTime: active ? "" : String(a?.out_of_alarm_time ?? time),
    area: String(a?.area ?? ""),
    serverName: String(a?.server_name ?? ""),
    group: String(a?.group ?? ""),
    alarmName: name,
    alarmShortName: name.split(/[.:/]/).pop() || name,
    conditionName: String(a?.condition_name ?? ""),
    message: String(a?.message ?? ""),
    currentValue: a?.current_value === undefined || a?.current_value === null ? "" : String(a.current_value),
    limitValueExceeded: a?.limit_value === undefined || a?.limit_value === null ? "" : String(a.limit_value),
    tag1: "", tag2: "", tag3: "", tag4: "",
    alarmCount: Number(a?.alarm_count ?? 1) || 1,
    alarmClass: String(a?.alarm_class ?? ""),
    eventCategory: String(a?.event_category ?? ""),
    userName: "", computer: "", userComment: ""
  };
}

/** The columns the Columns tab can show: the field of the setup -> where its value is in a row. */
export const SUMMARY_FIELDS: Record<string, keyof SummaryRow | "icon-priority" | "icon-state"> = {
  "Priority": "icon-priority",
  "Security": "severity",
  "Alarm State": "icon-state",
  "Event Time": "eventTime",
  "In Alarm Time": "inAlarmTime",
  "Acknowledge Time": "acknowledgeTime",
  "Out of Alarm Time": "outOfAlarmTime",
  "Area": "area",
  "Server Name": "serverName",
  "Group": "group",
  "Alarm Name": "alarmName",
  "Alarm Short Name": "alarmShortName",
  "Condition Name": "conditionName",
  "Message": "message",
  "Alarm Count": "alarmCount",
  "Alarm Class": "alarmClass",
  "Event Category": "eventCategory"
};

/** "Short Date + Time" and its relatives. */
export function formatSummaryTime(value: string, format: string): string {
  const d = new Date(value);
  if (!value || Number.isNaN(d.getTime())) {
    return "";
  }
  const two = (n: number): string => String(n).padStart(2, "0");
  const date = `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  const hours = d.getHours() % 12 || 12;
  const time = `${hours}:${two(d.getMinutes())}:${two(d.getSeconds())} ${d.getHours() < 12 ? "AM" : "PM"}`;
  return /time/i.test(format) && !/date/i.test(format) ? time : /date/i.test(format) && !/time/i.test(format) ? date : `${date} ${time}`;
}

/** Only #rgb / #rrggbb colours (or names) reach the styles. */
export function safeColor(value: any, fallback: string): string {
  const text = String(value ?? "").trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(text) || /^[a-zA-Z]{3,20}$/.test(text) ? text : fallback;
}

/** A font of the setup ("MS Shell Dlg, 8.25 pt" or "Arial") as style values; nothing when it is empty. */
export function fontStyle(value: any): Record<string, string> {
  const text = String(value ?? '').replace(/^Font:\s*/i, '').trim();
  if (!text) { return {}; }
  const parts = text.split(',').map(t => t.trim()).filter(Boolean);
  const out: Record<string, string> = {};
  const family = parts.find(t => !/^\d+(\.\d+)?\s*pt$/i.test(t) && !/^(bold|italic|regular)$/i.test(t));
  const size = parts.find(t => /^\d+(\.\d+)?\s*pt$/i.test(t));
  if (family) { out['font-family'] = `'${family.replace(/[^\w .-]/g, '')}', Arial, sans-serif`; }
  if (size) { out['font-size'] = `${parseFloat(size)}pt`; }
  if (parts.some(t => /^bold$/i.test(t))) { out['font-weight'] = '700'; }
  if (parts.some(t => /^italic$/i.test(t))) { out['font-style'] = 'italic'; }
  return out;
}

// ---------------- Alarm and Event Banner ----------------

/** Y / N values of the setup; the fallback is used when the value is empty. */
function flag(value: any, fallback: boolean): boolean {
  return value === undefined || value === null || value === '' ? fallback : String(value).toUpperCase().startsWith('Y');
}

/** The button size of the General tab ("Small", "Medium", "Large" or "Small 16x16") in pixels. */
export function buttonPixels(size: any): number {
  const text = String(size ?? '');
  const sized = /(\d+)\s*x/i.exec(text);
  if (sized) { return Number(sized[1]); }
  return /large/i.test(text) ? 32 : /medium/i.test(text) ? 24 : 16;
}

/**
 * The Alarm and Event Banner has its own setup (General, Columns, statusBarButton, statusBarPanel, states, sort). The grid is the
 * one of the summary, so the banner setup is turned into the names the grid reads: no toolbar, no headings, no details pane.
 */
export function bannerToGridProps(banner: any): any {
  const g = banner?.General ?? {};
  const px = buttonPixels(g.BUTTON_SIZE);
  return {
    appearance: {
      TOOLBAR_DISPLAYED: 'N',
      COLUMN_HEADINGS_DISPLAYED: 'N',
      DETAILS_PANE_DISPLAYED: 'N',
      STATUS_BAR_DISPLAYED: flag(g.HIDE_BAR, false) ? 'N' : 'Y',
      TOOLTIPS_DISPLAYED: flag(g.SHOW_TOOLTIPS, true) ? 'Y' : 'N',
      BKG_COLOR_GRID: g.BACKGROUND_COLOR,
      SELECTION_FOREGROUND_COLOR: g.SELECTED_ITEM_TEXT_COLOR,
      SELECTION_BACKGROUND_COLOR: g.SELECTED_ITEM_BACKGROUND_COLOR,
      FONT_RT: g.FONT_AL,
      FONT_STATUS_BAR: g.FONT_SB,
      ICON_SIZE_STATUS_BAR: `${px}x${px}`,
      HORIZONTAL_GRID_LINES_DISPLAYED: 'N',
      VERTICAL_GRID_LINES_DISPLAYED: 'N',
      VERTICAL_SCROLL_BAR: 'Y',
      HORIZONTAL_SCROLL_BAR: 'N'
    },
    columns: banner?.Columns ?? { data: [] },
    toolBar: { data: [] },
    StatusBar: banner?.statusBarPanel ?? { data: [] },
    states: banner?.states ?? { data: [] },
    sort: banner?.sort ?? {},
    behavior: {
      ROW_DOUBLE_CLICK_ACTION: g.ROW_DOUBLE_CLICK_ACTION,
      DISPLAY_CONTEXT_MENU: 'N',
      ALLOW_SORTING_CLICK_HEADINGS: 'N',
      ALLOW_COLUMNS_RESIZED: 'N',
      ALLOW_DETAIL_PANE_HEIGHT_ADJUSTED: 'N'
    }
  };
}

/** The number of rows the banner shows (General tab "Number of rows"); 3 when it is not a usable number. */
export function bannerRowCount(banner: any): number {
  const n = Math.floor(Number(banner?.General?.NUMBER_OF_ROWS));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 50) : 3;
}

/** An svg of the setup as an image address (an image cannot run scripts); '' when it is not an svg. */
export function svgImage(svg: any): string {
  const text = String(svg ?? '').trim();
  return /^<svg[\s>]/i.test(text) ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text) : '';
}

// ---------------- Alarm and Event Log Viewer ----------------

/** The columns the Log Viewer can show (the Columns tab): the field of the setup -> where its value is in a row. */
export const LOG_FIELDS: Record<string, keyof SummaryRow | "icon-priority" | "icon-state"> = {
  "Priority": "icon-priority",
  "Security": "severity",
  "Alarm State": "icon-state",
  "Event Time": "eventTime",
  "Area": "area",
  "Server Name": "serverName",
  "Group": "group",
  "Event Source": "alarmName",
  "Alarm Name": "alarmName",
  "Condition Name": "conditionName",
  "Message": "message",
  "User Name": "userName",
  "Computer": "computer",
  "User Comment": "userComment",
  "Current Value": "currentValue",
  "Limit Value Exceeded": "limitValueExceeded",
  "Tag 1 Value": "tag1"
};

const LOG_KINDS: Record<string, { kind: SummaryRow["stateKind"]; text: string }> = {
  inAlarmUnack: { kind: "inAlarmUnack", text: "In Alarm, Unacked" },
  inAlarmAck: { kind: "inAlarmAck", text: "In Alarm, Acked" },
  normalUnack: { kind: "normalUnack", text: "Normal, Unacked" },
  normalAck: { kind: "normalAck", text: "Normal, Acked" },
  activeEvent: { kind: "event", text: "Active Event" },
  normalEvent: { kind: "normalEvent", text: "Normal Event" }
};

/** A record of the log database (GET /api/log/events) as a row of the grid. */
export function logRowOf(r: any): SummaryRow {
  const severity = Number.isFinite(Number(r?.severity)) ? Number(r.severity) : 0;
  const kind = LOG_KINDS[String(r?.kind)] ?? LOG_KINDS["normalUnack"];
  const event = kind.kind === "event" || kind.kind === "normalEvent";
  const name = String(r?.event_source ?? "");
  const time = String(r?.event_time ?? "");
  return {
    ALARM_ID: String(r?.id ?? ""),
    priority: event ? "Event" : priorityOf(severity),
    severity,
    stateText: kind.text,
    stateKind: kind.kind,
    eventTime: time,
    inAlarmTime: "", acknowledgeTime: "", outOfAlarmTime: "",
    area: String(r?.area ?? ""),
    serverName: String(r?.server_name ?? ""),
    group: String(r?.grp ?? ""),
    alarmName: name,
    alarmShortName: name.split(/[.:/]/).pop() || name,
    conditionName: String(r?.condition_name ?? ""),
    message: String(r?.message ?? ""),
    currentValue: String(r?.current_value ?? ""),
    limitValueExceeded: String(r?.limit_value ?? ""),
    tag1: String(r?.tag1 ?? ""), tag2: "", tag3: "", tag4: "",
    alarmCount: 1,
    alarmClass: String(r?.alarm_class ?? ""),
    eventCategory: "",
    userName: String(r?.user_name ?? ""),
    computer: String(r?.computer ?? ""),
    userComment: String(r?.user_comment ?? "")
  };
}

/**
 * The Log Viewer has its own setup (General, Columns, toolbar, states). The grid is the one of the summary, so the setup is turned
 * into the names the grid reads (the General tab gives the flags, colours and fonts).
 */
export function logViewerToGridProps(setup: any): any {
  const g = setup?.General ?? {};
  return {
    appearance: {
      TOOLBAR_DISPLAYED: g.TOOLBAR,
      COLUMN_HEADINGS_DISPLAYED: 'Y',
      DETAILS_PANE_DISPLAYED: g.DETAIL_PANS,
      STATUS_BAR_DISPLAYED: g.STATUS_BAR,
      TOOLTIPS_DISPLAYED: g.TOOLTIPS,
      HORIZONTAL_GRID_LINES_DISPLAYED: g.HORIZONTAL_GRID_LINES,
      VERTICAL_GRID_LINES_DISPLAYED: g.VERTICA_GRIDLINES ?? g.VERTICAL_GRIDLINES,
      HORIZONTAL_SCROLL_BAR: 'Y',
      VERTICAL_SCROLL_BAR: 'Y',
      TEXT_COLOR_TOOLBAR: g.TEXT_COLOR,
      BKG_COLOR_TOOLBAR: g.BACKGROUND_COLOR,
      TEXT_COLOR_CH: g.TEXT_COLOR_CH,
      BKG_COLOR_CH: g.BACKGROUND_COLOR_CH,
      SELECTION_FOREGROUND_COLOR: g.SELECTION_FOREGROUND_COLOR,
      SELECTION_BACKGROUND_COLOR: g.SELECTION_BACKGROUND_COLOR,
      LINE_COLOR: g.LINE_COLOR,
      BKG_COLOR_GRID: g.BACKGROUND_COLOR_GRID,
      TEXT_COLOR_DP: g.TEXT_COLOR_DP,
      BKG_COLOR_DP: g.BACKGROUND_COLOR_DP,
      HEIGHT_PERCENT: g.HEIGHT_PERCENT,
      FONT_RT: g.TEXT_FONT,
      FONT_CH: g.TEXT_FONT,
      FONT_DP: g.TEXT_FONT,
      FONT_TOOLBAR: g.TEXT_FONT,
      FONT_STATUS_BAR: g.TEXT_FONT,
      FONT_PRINT: g.DETAIL_POINT_FONT,
      ICON_STYLE: g.ICON_STYLE
    },
    columns: setup?.Columns ?? { data: [] },
    toolBar: setup?.toolbar ?? { data: [] },
    StatusBar: { data: [] },
    states: setup?.states ?? { data: [] },
    sort: {},
    behavior: {
      ROW_DOUBLE_CLICK_ACTION: 'No Action',
      DISPLAY_CONTEXT_MENU: 'N',
      ALLOW_SORTING_CLICK_HEADINGS: 'N',
      ALLOW_COLUMNS_RESIZED: 'N',
      ALLOW_DETAIL_PANE_HEIGHT_ADJUSTED: g.ALLOW_DETAILS_APNE_TO_BE_ADJUSTED
    }
  };
}
// ---------------- Display filters (Log Viewer) ----------------

export interface DisplayFilterCondition {
  order: number;
  /** How the condition joins the one before it: AND or OR. */
  join: 'AND' | 'OR';
  open: number;
  field: string;
  operator: string;
  value: string;
  close: number;
}

export interface DisplayFilter {
  id: string;
  name: string;
  whereClause: string;
  conditions: DisplayFilterCondition[];
}

/** The filters from the two queries of the setup (GET_SCD_ALARM_DISPLAY_FILTERS_QUERY and ..._CONDITIONS_QUERY). */
export function parseDisplayFilters(queries: any): DisplayFilter[] {
  const rowsOf = (name: string): any[] => (Array.isArray(queries) ? queries : [])
    .filter(q => q?.query === name).flatMap(q => (Array.isArray(q?.data) ? q.data : []));
  const conditions = rowsOf('GET_SCD_ALARM_DISPLAY_FILTERS_CONDITIONS_QUERY');
  return rowsOf('GET_SCD_ALARM_DISPLAY_FILTERS_QUERY').map(f => ({
    id: String(f.FILTER_ID),
    name: String(f.FILTER_NAME ?? ''),
    whereClause: String(f.WHERE_CLAUSE ?? ''),
    conditions: conditions
      .filter(c => String(c.FILTER_ID) === String(f.FILTER_ID) && (c.SHAPE_ID === undefined || f.SHAPE_ID === undefined || c.SHAPE_ID === f.SHAPE_ID))
      .map(c => ({
        order: Number(c.CONDITION_ORDER) || 0,
        join: /^or$/i.test(String(c.CONDITION ?? '').trim()) ? 'OR' as const : 'AND' as const,
        open: (String(c.BRACKET_OPEN ?? '').match(/\(/g) ?? []).length,
        field: String(c.EVENT_FIELD ?? ''),
        operator: String(c.WHERE_FIELD ?? '=='),
        value: String(c.VALUE ?? ''),
        close: (String(c.BRACKET_CLOSE ?? '').match(/\)/g) ?? []).length
      }))
      .sort((a, b) => a.order - b.order)
  }));
}

/** The text of a field of a row: "ALARM_CLASS" and "Alarm Class" are both the Alarm Class column. */
function filterFieldValue(row: SummaryRow, field: string): string {
  const title = field.replace(/_/g, ' ').trim().toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
  const target = (LOG_FIELDS[title] ?? SUMMARY_FIELDS[title]) as string | undefined;
  const key = target === 'icon-priority' ? 'priority' : target === 'icon-state' ? 'stateText' : target;
  if (key && key in row) { return String((row as any)[key] ?? ''); }
  const squashed = field.replace(/[\s_]/g, '').toLowerCase();
  const direct = Object.keys(row).find(k => k.toLowerCase() === squashed);
  return direct ? String((row as any)[direct] ?? '') : '';
}

function compareCondition(actual: string, operator: string, expected: string): boolean {
  const op = operator.trim().toUpperCase();
  if (op === 'LIKE' || op === 'NOT LIKE') {
    const pattern = new RegExp('^' + expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i');
    return pattern.test(actual) === (op === 'LIKE');
  }
  if (op === 'CONTAINS') { return actual.toLowerCase().includes(expected.toLowerCase()); }
  const numeric = actual.trim() !== '' && expected.trim() !== '' && Number.isFinite(Number(actual)) && Number.isFinite(Number(expected));
  const diff = numeric ? Number(actual) - Number(expected) : actual.toLowerCase().localeCompare(expected.toLowerCase());
  switch (op) {
    case '==': case '=': return diff === 0;
    case '!=': case '<>': return diff !== 0;
    case '<': return diff < 0;
    case '>': return diff > 0;
    case '<=': return diff <= 0;
    case '>=': return diff >= 0;
    default: return false;
  }
}

/**
 * Whether a row passes a display filter: its conditions in their order, each joined to the one before with AND or OR, with the
 * brackets of the setup (AND goes before OR). A filter without conditions lets everything pass.
 */
export function rowMatchesFilter(row: SummaryRow, filter: DisplayFilter | null | undefined): boolean {
  if (!filter || !filter.conditions.length) { return true; }
  const tokens: (string | boolean)[] = [];
  filter.conditions.forEach((c, i) => {
    if (i > 0) { tokens.push(c.join); }
    for (let k = 0; k < c.open; k++) { tokens.push('('); }
    tokens.push(compareCondition(filterFieldValue(row, c.field), c.operator, c.value));
    for (let k = 0; k < c.close; k++) { tokens.push(')'); }
  });
  let at = 0;
  const primary = (): boolean => {
    const t = tokens[at++];
    if (t === '(') { const v = or(); if (tokens[at] === ')') { at++; } return v; }
    return t === true;
  };
  const and = (): boolean => { let v = primary(); while (tokens[at] === 'AND') { at++; const r = primary(); v = v && r; } return v; };
  const or = (): boolean => { let v = and(); while (tokens[at] === 'OR') { at++; const r = and(); v = v || r; } return v; };
  return or();
}
