// Shared by the alarm and event summary components: turns the alarms of the server into the rows of the grid.

export interface SummaryRow {
  ALARM_ID: string;
  priority: string;          // Urgent / High / Medium / Low / Event
  severity: number;
  stateText: string;         // "In Alarm, Unacked" ...
  stateKind: "inAlarmUnack" | "inAlarmAck" | "normalUnack" | "normalAck" | "event";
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
    eventCategory: String(a?.event_category ?? "")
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
