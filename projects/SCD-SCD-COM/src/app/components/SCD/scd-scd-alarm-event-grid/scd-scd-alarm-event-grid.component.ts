import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { SortDescriptor } from '@progress/kendo-data-query';
import { SUMMARY_FIELDS, SummaryRow, fontStyle, formatSummaryTime, safeColor, summaryRowOf } from '../scd-alarm-event-summary/summary-model';

/**
 * The master grid of the Alarm and Event Summary. It shows the alarms it is given (the ones the OPC UA server sent) and is
 * set up by summaryProperties: appearance, columns, toolBar, states, sort and behavior (the Alarm and Event Summary Properties).
 * While the display is in Edit mode (running = false) no data is shown.
 */
@Component({
  selector: 'app-scd-scd-alarm-event-grid',
  templateUrl: './scd-scd-alarm-event-grid.component.html',
  styleUrls: ['./scd-scd-alarm-event-grid.component.scss'],
  standalone: false
})
export class ScdAlarmEventScdScdAlarmEventGridGridComponent implements OnChanges, OnDestroy {
  /** The alarms of the server, as the diagram has them. */
  @Input() public alarms: any[] = [];
  /** False in Edit mode: nothing is shown. */
  @Input() public running = false;
  /** Whether the OPC UA server is connected (the first status bar panel). */
  @Input() public connected = true;
  /** The setup (see summaryProperties below for the format); the sample is used when none is given. */
  @Input() public properties: any = null;

  @Output() readCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() clearCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() saveCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();
  /** The Details Pane button of the toolbar. */
  @Output() detailsToggleOutput: EventEmitter<boolean> = new EventEmitter();
  /** The row double-click action of the Behavior tab (anything but "No Action" and "Alarm Details" is left to the screen). */
  @Output() rowActionOutput: EventEmitter<{ action: string; row: SummaryRow }> = new EventEmitter();

  /** Kept for the parent screens that send a componentConfig; the grid has nothing to take from it. */
  @Input() public set setComponentConfig_Input(_config: any) { /* nothing to take */ }

  public readonly sample = summaryProperties;
  public compSelector = 'app-scd-scd-alarm-event-grid';

  private all: SummaryRow[] = [];
  public view: SummaryRow[] = [];
  public selectedId = '';
  public filterMode = 'all';
  public findText = '';
  public findOpen = false;
  public frozen = false;
  public detailsShown = true;
  public userSort: SortDescriptor[] = [];
  public menu: { x: number; y: number; row: SummaryRow } | null = null;
  private known = new Set<string>();
  private firstRead = true;
  private blinkOn = true;
  private blinkTimer: any = null;

  private get props(): any { return this.properties ?? this.sample; }
  public get appearance(): any { return this.props.appearance ?? {}; }
  public get behavior(): any { return this.props.behavior ?? {}; }
  private yes(value: any, fallback = true): boolean { return value === undefined || value === null || value === '' ? fallback : String(value).toUpperCase().startsWith('Y'); }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['properties']) {
      this.detailsShown = this.yes(this.appearance.DETAILS_PANE_DISPLAYED);
      this.detailsToggleOutput.emit(this.detailsShown);
    }
    if (changes['alarms'] || changes['running'] || changes['properties']) {
      console.log ("changes received")
      this.read();
    }
    if (changes['running']) {
      this.running ? this.startBlink() : this.stopBlink();
    }
  }

  ngOnDestroy(): void {
    this.stopBlink();
  }

  private startBlink(): void {
    this.stopBlink();
    this.blinkTimer = setInterval(() => { this.blinkOn = !this.blinkOn; }, 600);
  }

  private stopBlink(): void {
    if (this.blinkTimer) {
      clearInterval(this.blinkTimer);
      this.blinkTimer = null;
    }
    this.blinkOn = true;
  }

  /** Takes the alarms again (the Refresh button, and every change of the alarms). */
  private read(): void {
    if (!this.running) {
      this.all = [];
    } else if (!this.frozen) {
      this.all = (this.alarms ?? []).map(summaryRowOf);
      this.playSounds();
    }
    this.recompute();
  }

  /** The States tab can name a sound for a state: it plays once when a new alarm of that state arrives. */
  private playSounds(): void {
    const fresh = this.all.filter(r => !this.known.has(r.ALARM_ID));
    this.all.forEach(r => this.known.add(r.ALARM_ID));
    if (this.firstRead) {
      this.firstRead = false;
      return;
    }
    for (const row of fresh) {
      const sound = String(this.stateConfig(this.stateTypeOf[row.stateKind], row.priority)?.SOUND ?? '').trim();
      if (sound && typeof Audio !== 'undefined') {
        try { void new Audio(sound).play().catch(() => undefined); } catch { /* no sound */ }
        break;
      }
    }
  }

  public refresh(): void {
    this.frozen = false;
    this.read();
  }

  public stop(): void {
    this.frozen = true;
  }

  // ---- columns, toolbar and states from the setup ----

  public get columns(): any[] {
    const rows: any[] = (this.props.columns?.data ?? []).filter((c: any) => this.yes(c.SHOW_COLUMN_BUTTON_PANEL, false));
    return rows
      .map((c: any, index: number) => ({ c, index }))
      .sort((a, b) => (Number(a.c.ROW_ORDER) - Number(b.c.ROW_ORDER)) || (a.index - b.index))
      .map(({ c }) => {
        const key = SUMMARY_FIELDS[String(c.SHOW_COLUMN_FIELD)] ?? null;
        const icon = key === 'icon-priority' || key === 'icon-state';
        return {
          field: String(c.SHOW_COLUMN_FIELD),
          key,
          icon,
          title: c.HEADING_TEXT || (key === 'icon-priority' ? '!' : key === 'icon-state' ? '\u{1F514}' : String(c.SHOW_COLUMN_FIELD)),
          tip: c.TOOLTIP || String(c.SHOW_COLUMN_FIELD),
          width: Number(c.WIDTH) || 100,
          align: String(c.ALIGN || 'Left').toLowerCase(),
          format: String(c.FORMAT || '')
        };
      })
      .filter(col => col.key);
  }

  public get toolbarItems(): any[] {
    return [...(this.props.toolBar?.data ?? [])]
      .filter((t: any) => this.yes(t.SHOW_COLUMN_BUTTON_PANEL, false))
      .sort((a: any, b: any) => Number(a.ROW_ORDER) - Number(b.ROW_ORDER));
  }

  public readonly toolIcons: Record<string, string> = {
    'Edit Filter': '\u2699', 'Refresh': '\u27F3', 'Stop': '\u25A0', 'Find': '\u{1F50D}', 'Details Pane': '\u25A4', 'Print': '\u{1F5A8}'
  };

  public get showToolbar(): boolean { return this.yes(this.appearance.TOOLBAR_DISPLAYED); }
  public get showStatusBar(): boolean { return this.yes(this.appearance.STATUS_BAR_DISPLAYED); }

  /** The panels of the status bar (the StatusBar tab): the ones set to Y, in their order, with their count. */
  public get statusItems(): { key: string; icon: string; tip: string; value: number | null; color: string }[] {
    const n = (kind: string): number => this.all.filter(r => r.stateKind === kind).length;
    const list: any[] = this.props.StatusBar?.data ?? this.props.statusBar?.data ?? [];
    const seen = new Set<string>();
    const out: { key: string; icon: string; tip: string; value: number | null; color: string }[] = [];
    for (const row of [...list].sort((a, b) => Number(a.ROW_ORDER) - Number(b.ROW_ORDER))) {
      const field = String(row.SHOW_COLUMN_FIELD);
      if (seen.has(field)) { continue; }
      seen.add(field);
      if (!this.yes(row.SHOW_COLUMN_BUTTON_PANEL, false)) { continue; }
      const tip = String(row.TOOLTIP || field);
      if (/connect/i.test(field) && !/disconnect/i.test(field)) {
        if (this.connected) { out.push({ key: 'connected', icon: '\u2691', tip, value: null, color: '#2e9e2e' }); }
      } else if (/disconnect/i.test(field)) {
        if (!this.connected) { out.push({ key: 'disconnected', icon: '\u2691', tip, value: null, color: '#c00000' }); }
      } else if (/queue/i.test(field)) {
        out.push({ key: 'total', icon: '#', tip, value: this.all.length, color: 'inherit' });
      } else if (/in alarm and unack/i.test(field)) {
        out.push({ key: 'unack', icon: '\u{1F514}', tip, value: n('inAlarmUnack'), color: '#c00000' });
      } else if (/in alarm and ack/i.test(field)) {
        out.push({ key: 'ack', icon: '\u2713', tip, value: n('inAlarmAck'), color: '#000000' });
      } else if (/normal and unack/i.test(field)) {
        out.push({ key: 'normalUnack', icon: '\u{1F514}', tip, value: n('normalUnack'), color: '#808080' });
      } else if (/event active/i.test(field)) {
        out.push({ key: 'event', icon: '\u26A1', tip, value: n('event'), color: '#808080' });
      } else if (/fault/i.test(field)) {
        out.push({ key: 'fault', icon: '\u26A0', tip, value: 0, color: '#808080' });
      } else if (/ignore/i.test(field)) {
        out.push({ key: 'ignored', icon: '?', tip, value: 0, color: '#808080' });
      }
    }
    return out;
  }
  public get showTips(): boolean { return this.yes(this.appearance.TOOLTIPS_DISPLAYED); }
  public tip(text: string): string | null { return this.showTips ? text : null; }

  public get gridStyle(): Record<string, string> {
    const a = this.appearance;
    return {
      '--hline': this.yes(a.HORIZONTAL_GRID_LINES_DISPLAYED, false) ? `1px solid ${safeColor(a.LINE_COLOR, '#808080')}` : 'none',
      '--vline': this.yes(a.VERTICAL_GRID_LINES_DISPLAYED, false) ? `1px solid ${safeColor(a.LINE_COLOR, '#808080')}` : 'none',
      '--oy': this.yes(a.VERTICAL_SCROLL_BAR) ? 'auto' : 'hidden',
      '--ox': this.yes(a.HORIZONTAL_SCROLL_BAR) ? 'auto' : 'hidden',
      '--gridbg': safeColor(a.BKG_COLOR_GRID, '#ffffff'),
      '--head': this.yes(a.COLUMN_HEADINGS_DISPLAYED) ? 'table-header-group' : 'none',
      '--rowff': fontStyle(a.FONT_RT)['font-family'] ?? 'inherit',
      '--rowfs': fontStyle(a.FONT_RT)['font-size'] ?? 'inherit',
      '--toolpx': `${this.toolbarIconSize}px`
    };
  }

  public get headerStyle(): Record<string, string> {
    const a = this.appearance;
    return { background: safeColor(a.BKG_COLOR_CH, '#ffffff'), color: safeColor(a.TEXT_COLOR_CH, '#000000'), 'font-weight': '600', ...fontStyle(a.FONT_CH) };
  }

  public get toolbarStyle(): Record<string, string> {
    const a = this.appearance;
    return { background: safeColor(a.BKG_COLOR_TOOLBAR, '#ffffff'), color: safeColor(a.TEXT_COLOR_TOOLBAR, '#000000'), 'font-family': String(a.FONT_TOOLBAR || 'Arial'), ...fontStyle(a.FONT_TOOLBAR) };
  }

  /** The icon size of the toolbar ("Small 16x16"). */
  public get toolbarIconSize(): number {
    return Number(/(\d+)\s*x/i.exec(String(this.appearance.ICON_SIZE_TOOLBAR))?.[1]) || 16;
  }

  /** Where the toolbar is: Top, Bottom, Left or Right. */
  public get toolbarPosition(): string {
    const p = String(this.appearance.POSITION || 'Top').trim().toLowerCase();
    return ['bottom', 'left', 'right'].includes(p) ? p : 'top';
  }

  public get statusStyle(): Record<string, string> {
    // The icon size of the status bar sets its height and the size of its text ("Small 16x16").
    const size = Number(/(\d+)\s*x/i.exec(String(this.appearance.ICON_SIZE_STATUS_BAR))?.[1]) || 16;
    return { 'font-family': String(this.appearance.FONT_STATUS_BAR || 'Arial'), 'font-size.px': String(Math.round(size * 0.75)), 'min-height.px': String(size + 8) };
  }

  /** The states tab: the colours and blinking of an event type and priority. */
  private stateConfig(type: string, priority: string): any | null {
    let current = '';
    for (const s of (this.props.states?.data ?? [])) {
      if (s.EVENT_TYPE) {
        current = String(s.EVENT_TYPE);
      }
      if (current === type && String(s.PRIORITY) === priority) {
        return s;
      }
    }
    return null;
  }

  private readonly stateTypeOf: Record<string, string> = {
    inAlarmUnack: 'In Alarm Unacknowledged', inAlarmAck: 'In Alarm Acknowledged',
    normalUnack: 'Normal Unacknowledged', normalAck: 'Normal Acknowledged', event: 'Event Active'
  };

  /**
   * Not acknowledged alarms are red (the most urgent ones with a red background), acknowledged ones black; the colour and
   * blinking of the other states come from the States tab.
   */
  public rowStyle(row: SummaryRow): Record<string, string> {
    const a = this.appearance;
    if (row.ALARM_ID === this.selectedId) {
      return { background: safeColor(a.SELECTION_BACKGROUND_COLOR, '#57B9FF'), color: safeColor(a.SELECTION_FOREGROUND_COLOR, '#ffffff') };
    }
    const config = this.stateConfig(this.stateTypeOf[row.stateKind], row.priority);
    const bg = safeColor(config?.BACKGROUND_COLOR, safeColor(a.BKG_COLOR_GRID, '#ffffff'));
    const text = safeColor(config?.TEXT_COLOR, '#000000');
    if (row.stateKind === 'inAlarmUnack') {
      const urgent = row.priority === 'Urgent';
      const hidden = this.yes(config?.BLINK, false) && !this.blinkOn;
      return urgent
        ? { background: hidden ? bg : '#C00000', color: hidden ? text : '#ffffff' }
        : { background: bg, color: hidden ? bg : text };
    }
    return { background: bg, color: row.stateKind.endsWith('Ack') ? '#000000' : text };
  }

  // ---- filter, find and sort ----

  public readonly filterOptions = [
    { id: 'all', label: 'Not Filtered' }, { id: 'unack', label: 'Not acknowledged' },
    { id: 'ack', label: 'Acknowledged' }, { id: 'inAlarm', label: 'In alarm' }
  ];

  public get filterLabel(): string {
    return this.filterOptions.find(f => f.id === this.filterMode)?.label ?? 'Not Filtered';
  }

  public setFilter(mode: string): void {
    this.filterMode = mode;
    this.recompute();
  }

  public toggleFind(): void {
    this.findOpen = !this.findOpen;
    if (!this.findOpen) {
      this.findText = '';
      this.recompute();
    }
  }

  public onFind(text: string): void {
    this.findText = text;
    this.recompute();
  }

  public onSort(sort: SortDescriptor[]): void {
    this.userSort = this.yes(this.behavior.ALLOW_SORTING_CLICK_HEADINGS) ? sort : [];
    this.recompute();
  }

  /** Not acknowledged alarms first (the most urgent on top), acknowledged ones go down; then the Sort tab. */
  private get groupRank(): Record<string, number> {
    return { inAlarmUnack: 0, normalUnack: 1, event: 2, inAlarmAck: 3, normalAck: 4 };
  }

  private setupSort(): { key: keyof SummaryRow; dir: number }[] {
    const s = this.props.sort ?? {};
    const out: { key: keyof SummaryRow; dir: number }[] = [];
    for (const [field, dir] of [[s.SORT_BY_FIELD, s.SORT_BY_FIELD_ASC_DESC], [s.THEN_BY, s.THEN_BY_FIELD_ASC_DESC], [s.THEN_BY_2, s.THEN_BY_2_FIELD_ASC_DESC]]) {
      const key = SUMMARY_FIELDS[String(field)];
      if (key && key !== 'icon-priority' && key !== 'icon-state') {
        out.push({ key: key as keyof SummaryRow, dir: String(dir).toUpperCase() === 'DESC' ? -1 : 1 });
      }
    }
    return out;
  }

  public get sortedBy(): string {
    const user = this.userSort[0];
    return user ? (this.columns.find(c => c.key === user.field)?.field ?? 'Alarm State') : 'Alarm State';
  }

  private compare(a: any, b: any): number {
    if (typeof a === 'number' && typeof b === 'number') {
      return a - b;
    }
    return String(a ?? '').localeCompare(String(b ?? ''), undefined, { numeric: true });
  }

  private recompute(): void {
    const find = this.findText.trim().toLowerCase();
    let rows = this.all.filter(r => {
      if (this.filterMode === 'unack' && !r.stateKind.endsWith('Unack')) { return false; }
      if (this.filterMode === 'ack' && !r.stateKind.endsWith('Ack')) { return false; }
      if (this.filterMode === 'inAlarm' && !r.stateKind.startsWith('inAlarm')) { return false; }
      return !find || [r.alarmName, r.message, r.conditionName, r.area, r.serverName].some(v => String(v).toLowerCase().includes(find));
    });
    const user = this.userSort[0];
    const setup = this.setupSort();
    rows = rows
      .map((row, index) => ({ row, index }))
      .sort((x, y) => {
        if (user?.field) {
          const diff = this.compare((x.row as any)[user.field], (y.row as any)[user.field]) * (user.dir === 'desc' ? -1 : 1);
          if (diff) { return diff; }
        } else {
          const rank = this.groupRank[x.row.stateKind] - this.groupRank[y.row.stateKind];
          if (rank) { return rank; }
          const urgent = y.row.severity - x.row.severity;
          if (urgent) { return urgent; }
          for (const s of setup) {
            const diff = this.compare(x.row[s.key], y.row[s.key]) * s.dir;
            if (diff) { return diff; }
          }
        }
        return x.index - y.index;
      })
      .map(({ row }) => row);
    this.view = rows;
    if (this.selectedId && !rows.some(r => r.ALARM_ID === this.selectedId)) {
      this.selectedId = '';
      this.clearCompletedOutput.emit({});
    }
  }

  // ---- status bar ----

  public get counts(): { total: number; unack: number; ack: number } {
    const total = this.all.length;
    const unack = this.all.filter(r => r.stateKind.endsWith('Unack')).length;
    return { total, unack, ack: this.all.filter(r => r.stateKind.endsWith('Ack')).length };
  }

  // ---- cells ----

  public cell(row: SummaryRow, col: any): string {
    const value: any = (row as any)[col.key];
    if (/date|time/i.test(col.format) && typeof value === 'string' && /^\d{4}-/.test(value)) {
      return formatSummaryTime(value, col.format);
    }
    return value === undefined || value === null ? '' : String(value);
  }

  public priorityColor(row: SummaryRow): string {
    return row.priority === 'Urgent' ? '#D70040' : row.priority === 'High' ? '#FF8C00' : row.priority === 'Medium' ? '#FFD580' : '#3A753A';
  }

  public onRowClick(event: any): void {
    const row: SummaryRow | undefined = event?.dataItem;
    if (!row) {
      return;
    }
    this.selectedId = row.ALARM_ID;
    this.readCompletedOutput.emit(row);
  }

  public onRowDblClick(row: SummaryRow): void {
    const action = String(this.behavior.ROW_DOUBLE_CLICK_ACTION || 'No Action').trim();
    if (!row || /^no action$/i.test(action)) {
      return;
    }
    this.selectedId = row.ALARM_ID;
    this.readCompletedOutput.emit(row);
    if (/detail/i.test(action)) {
      this.detailsShown = true;
      this.detailsToggleOutput.emit(true);
    } else {
      this.rowActionOutput.emit({ action, row });
    }
  }

  public onRowContext(event: MouseEvent, row: SummaryRow): void {
    if (!this.yes(this.behavior.DISPLAY_CONTEXT_MENU)) {
      return;
    }
    event.preventDefault();
    this.selectedId = row.ALARM_ID;
    this.readCompletedOutput.emit(row);
    this.menu = { x: event.clientX, y: event.clientY, row };
  }

  public closeMenu(): void {
    this.menu = null;
  }

  public menuAction(name: string): void {
    const row = this.menu?.row;
    this.menu = null;
    if (name === 'Copy') {
      void navigator.clipboard?.writeText(`${row?.alarmName ?? ''}\t${row?.message ?? ''}`).catch(() => undefined);
    } else {
      this.toolbarClick(name);
    }
  }

  public rowClass = (context: any): any => ({ 'summary-row': true, 'summary-selected': context?.dataItem?.ALARM_ID === this.selectedId });

  public toolbarClick(name: string): void {
    switch (name) {
      case 'Refresh': this.refresh(); break;
      case 'Stop': this.stop(); break;
      case 'Find': this.toggleFind(); break;
      case 'Details Pane':
        this.detailsShown = !this.detailsShown;
        this.detailsToggleOutput.emit(this.detailsShown);
        break;
      case 'Print': this.print(); break;
      default: break;
    }
  }

  private print(): void {
    if (typeof window === 'undefined') {
      return;
    }
    const cols = this.columns.filter(c => !c.icon);
    const esc = (t: any): string => String(t ?? '').replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch] as string));
    const html = `<table border="1" cellspacing="0" cellpadding="3" style="border-collapse:collapse;font:12px Arial"><tr>${cols.map(c => `<th>${esc(c.field)}</th>`).join('')}</tr>${this.view.map(r => `<tr>${cols.map(c => `<td>${esc(this.cell(r, c))}</td>`).join('')}</tr>`).join('')}</table>`;
    const w = window.open('', '_blank', 'width=900,height=600');
    if (w) {
      w.document.write(`<title>Alarm and Event Summary</title>${html}`);
      w.document.close();
      w.print();
    }
  }
}

/**
 * The setup of the Alarm and Event Summary as it is read from the database (sample).
 * appearance, columns, toolBar, states, sort and behavior: the tabs of the Alarm and Event Summary Properties.
 */
export const summaryProperties = {
  "appearance": {
    "GENERAL_ID": 101,
    "SHAPE_ID": 1732,
    "COLUMN_HEADINGS_DISPLAYED": "Y",
    "HORIZONTAL_GRID_LINES_DISPLAYED": "N",
    "VERTICAL_GRID_LINES_DISPLAYED": "N",
    "HORIZONTAL_SCROLL_BAR": "Y",
    "VERTICAL_SCROLL_BAR": "Y",
    "DETAILS_PANE_DISPLAYED": "Y",
    "TOOLBAR_DISPLAYED": "Y",
    "STATUS_BAR_DISPLAYED": "Y",
    "TOOLTIPS_DISPLAYED": "Y",
    "ICON_STYLE": "Classic",
    "TEXT_COLOR_CH": "#000000",
    "BKG_COLOR_CH": "#FFFFFF",
    "FONT_CH": "",
    "SELECTION_FOREGROUND_COLOR": "#FFFFFF",
    "SELECTION_BACKGROUND_COLOR": "#57B9FF",
    "FONT_RT": "",
    "BKG_COLOR_GRID": "#FFFFFF",
    "LINE_COLOR": "#808080",
    "TEXT_COLOR_DP": "#000000",
    "BKG_COLOR_DP": "#FFFFFF",
    "FONT_DP": "",
    "HEIGHT_PERCENT": 30,
    "CONFIG_ALARM_STATUS_EXPLORER": "",
    "DEFAULT_POINT_FONT": "",
    "TEXT_COLOR_TOOLBAR": "#000000",
    "BKG_COLOR_TOOLBAR": "#FFFFFF",
    "FONT_TOOLBAR": "Arial",
    "ICON_SIZE_TOOLBAR": "Small 16x16 ",
    "POSITION": "Top",
    "ICON_SIZE_STATUS_BAR": "Small 16x16 ",
    "FONT_STATUS_BAR": "Arial"
  },
  "columns": {
    "data": [
      {
        "COLUMN_ID": 5829,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 1,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Priority",
        "HEADING_TEXT": "",
        "WIDTH": 25,
        "ALIGN": "Left",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><polygon points=\"40,4 76,40 40,76 4,40\" fill=\"#FF8C00\" stroke=\"#000000\" stroke-width=\"4\" stroke-linejoin=\"round\" /><circle cx=\"40\" cy=\"56\" r=\"3.5\" fill=\"#000000\" /><rect x=\"37\" y=\"24\" width=\"6\" height=\"26\" rx=\"3\" ry=\"3\" fill=\"#000000\" /></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5830,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 2,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Number",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Security",
        "HEADING_TEXT": "",
        "WIDTH": 40,
        "ALIGN": "Left",
        "FORMAT": "Number",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "800",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5831,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 3,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Alarm State",
        "HEADING_TEXT": "",
        "WIDTH": 25,
        "ALIGN": "Left",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 12 C31 12 26 22 26 34 L26 48 C26 52 23 54 18 56 L62 56 C57 54 54 52 54 48 L54 34 C54 22 49 12 40 12 Z\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"8\" r=\"3\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"62\" r=\"6\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5832,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 4,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Date",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Event Time",
        "HEADING_TEXT": "",
        "WIDTH": 165,
        "ALIGN": "Left",
        "FORMAT": "Short Date + Time",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "MM/DD/YYYY hh:mm:ss",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5833,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 5,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Date",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "In Alarm Time",
        "HEADING_TEXT": "",
        "WIDTH": 165,
        "ALIGN": "Left",
        "FORMAT": "Short Date + Time",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "MM/DD/YYYY hh:mm:ss",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5834,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 6,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Date",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Acknowledge Time",
        "HEADING_TEXT": "",
        "WIDTH": 165,
        "ALIGN": "Left",
        "FORMAT": "Short Date + Time",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "MM/DD/YYYY hh:mm:ss",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5835,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 7,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Date",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Out of Alarm Time",
        "HEADING_TEXT": "",
        "WIDTH": 165,
        "ALIGN": "Left",
        "FORMAT": "Short Date + Time",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "MM/DD/YYYY hh:mm:ss",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5836,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 8,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Text",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Area",
        "HEADING_TEXT": "",
        "WIDTH": 180,
        "ALIGN": "Left",
        "FORMAT": "Text",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "/Process Area 1/Premix",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5837,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 9,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Text",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Server Name",
        "HEADING_TEXT": "",
        "WIDTH": 180,
        "ALIGN": "Left",
        "FORMAT": "Text",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "Premix Main Server",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5838,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 10,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Text",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Group",
        "HEADING_TEXT": "",
        "WIDTH": 180,
        "ALIGN": "Left",
        "FORMAT": "Text",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "Group1.SubGroup1",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5839,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 11,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Text",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Alarm Name",
        "HEADING_TEXT": "",
        "WIDTH": 180,
        "ALIGN": "Right",
        "FORMAT": "Text",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "[Line1Controller]Program:Line1Program.MixingTank1",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5840,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 12,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Text",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Alarm Short Name",
        "HEADING_TEXT": "",
        "WIDTH": 180,
        "ALIGN": "Right",
        "FORMAT": "Text",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "MixingTank1",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5841,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 14,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Text",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Condition Name",
        "HEADING_TEXT": "",
        "WIDTH": 80,
        "ALIGN": "Left",
        "FORMAT": "Text",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "H|H|",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5842,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 14,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Text",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Message",
        "HEADING_TEXT": "",
        "WIDTH": 340,
        "ALIGN": "Left",
        "FORMAT": "Text",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "Mixing Tak1 level near capacity",
        "TOOLTIP": ""
      },
      {
        "COLUMN_ID": 5843,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 15,
        "ALARM_TYPE": "Summary",
        "ROW_TYPE": "Number",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Alarm Count",
        "HEADING_TEXT": "",
        "WIDTH": 40,
        "ALIGN": "Left",
        "FORMAT": "Number",
        "IMAGE_ICON": "",
        "CAPTION": "",
        "SAMPLE": "5",
        "TOOLTIP": ""
      }
    ],
    "total": 15
  },
  "toolBar": {
    "data": [
      {
        "COLUMN_ID": 5844,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 1,
        "ALARM_TYPE": "Toolbar",
        "ROW_TYPE": "",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Filter List",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "100",
        "IMAGE_ICON": "",
        "CAPTION": "(combo box)",
        "SAMPLE": "",
        "TOOLTIP": "Select a filter"
      },
      {
        "COLUMN_ID": 5845,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 2,
        "ALARM_TYPE": "Toolbar",
        "ROW_TYPE": "",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Edit Filter",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Image",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"10\" y=\"14\" width=\"60\" height=\"52\" rx=\"4\" ry=\"4\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"4\" stroke-linejoin=\"round\" /><rect x=\"10\" y=\"14\" width=\"60\" height=\"14\" rx=\"4\" ry=\"4\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"4\" stroke-linejoin=\"round\" /><circle cx=\"18\" cy=\"21\" r=\"2.5\" fill=\"#000000\" /><circle cx=\"26\" cy=\"21\" r=\"2.5\" fill=\"#000000\" /><circle cx=\"34\" cy=\"21\" r=\"2.5\" fill=\"#000000\" /><line x1=\"20\" y1=\"40\" x2=\"60\" y2=\"40\" stroke=\"#000000\" stroke-width=\"4\" stroke-linecap=\"round\" /><line x1=\"20\" y1=\"50\" x2=\"60\" y2=\"50\" stroke=\"#000000\" stroke-width=\"4\" stroke-linecap=\"round\" /><line x1=\"20\" y1=\"60\" x2=\"40\" y2=\"60\" stroke=\"#000000\" stroke-width=\"4\" stroke-linecap=\"round\" /><g transform=\"translate(64,50) rotate(45)\"><rect x=\"0\" y=\"0\" width=\"10\" height=\"20\" rx=\"1\" ry=\"1\" fill=\"#FF8C00\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\" /><polygon points=\"0,20 10,20 5,28\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\" /><line x1=\"0\" y1=\"6\" x2=\"10\" y2=\"6\" stroke=\"#000000\" stroke-width=\"3\" /></g></svg>",
        "CAPTION": "Edit Filter",
        "SAMPLE": "",
        "TOOLTIP": "Edit Filter"
      },
      {
        "COLUMN_ID": 5846,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 3,
        "ALARM_TYPE": "Toolbar",
        "ROW_TYPE": "",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Refresh",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Image",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M52 20 A20 20 0 0 0 28 20\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"10\" stroke-linecap=\"round\"/><polygon points=\"52,8 52,32 66,20\" fill=\"#00AA00\"/><path d=\"M28 60 A20 20 0 0 0 52 60\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"10\" stroke-linecap=\"round\"/><polygon points=\"28,72 28,48 14,60\" fill=\"#00AA00\"/></svg>",
        "CAPTION": "Refresh",
        "SAMPLE": "",
        "TOOLTIP": "Refresh the report"
      },
      {
        "COLUMN_ID": 5847,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 4,
        "ALARM_TYPE": "Toolbar",
        "ROW_TYPE": "",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Stop",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Image",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><circle cx=\"40\" cy=\"40\" r=\"34\" fill=\"#D32F2F\" stroke=\"#000000\" stroke-width=\"4\" /><line x1=\"30\" y1=\"30\" x2=\"50\" y2=\"50\" stroke=\"#FFFFFF\" stroke-width=\"8\" stroke-linecap=\"round\" /><line x1=\"50\" y1=\"30\" x2=\"30\" y2=\"50\" stroke=\"#FFFFFF\" stroke-width=\"8\" stroke-linecap=\"round\" /></svg>",
        "CAPTION": "Stop",
        "SAMPLE": "",
        "TOOLTIP": "Stop reading events from database"
      },
      {
        "COLUMN_ID": 5848,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 5,
        "ALARM_TYPE": "Toolbar",
        "ROW_TYPE": "",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Find",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Image",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><circle cx=\"34\" cy=\"34\" r=\"20\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"6\" /><line x1=\"48\" y1=\"48\" x2=\"68\" y2=\"68\" stroke=\"#000000\" stroke-width=\"8\" stroke-linecap=\"round\" /></svg>",
        "CAPTION": "Find",
        "SAMPLE": "",
        "TOOLTIP": "Find"
      },
      {
        "COLUMN_ID": 5849,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 6,
        "ALARM_TYPE": "Toolbar",
        "ROW_TYPE": "",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Details Pane",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Image",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"10\" y=\"16\" width=\"60\" height=\"48\" rx=\"3\" ry=\"3\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"4\" stroke-linejoin=\"round\" /><rect x=\"10\" y=\"16\" width=\"60\" height=\"12\" rx=\"3\" ry=\"3\" fill=\"#B0B0B0\" stroke=\"#000000\" stroke-width=\"4\" stroke-linejoin=\"round\" /><rect x=\"44\" y=\"28\" width=\"26\" height=\"36\" fill=\"#4CAF50\" stroke=\"#000000\" stroke-width=\"4\" /><circle cx=\"18\" cy=\"22\" r=\"2\" fill=\"#000000\" /><circle cx=\"25\" cy=\"22\" r=\"2\" fill=\"#000000\" /><circle cx=\"32\" cy=\"22\" r=\"2\" fill=\"#000000\" /><line x1=\"18\" y1=\"40\" x2=\"38\" y2=\"40\" stroke=\"#000000\" stroke-width=\"3\" stroke-linecap=\"round\" /><line x1=\"18\" y1=\"48\" x2=\"38\" y2=\"48\" stroke=\"#000000\" stroke-width=\"3\" stroke-linecap=\"round\" /><line x1=\"18\" y1=\"56\" x2=\"30\" y2=\"56\" stroke=\"#000000\" stroke-width=\"3\" stroke-linecap=\"round\" /><line x1=\"50\" y1=\"38\" x2=\"64\" y2=\"38\" stroke=\"#FFFFFF\" stroke-width=\"3\" stroke-linecap=\"round\" /><line x1=\"50\" y1=\"46\" x2=\"64\" y2=\"46\" stroke=\"#FFFFFF\" stroke-width=\"3\" stroke-linecap=\"round\" /><line x1=\"50\" y1=\"54\" x2=\"60\" y2=\"54\" stroke=\"#FFFFFF\" stroke-width=\"3\" stroke-linecap=\"round\" /></svg>",
        "CAPTION": "Details Pane",
        "SAMPLE": "",
        "TOOLTIP": "Show/Hide Details Pane"
      },
      {
        "COLUMN_ID": 5850,
        "SHAPE_ID": 1755,
        "ROW_ORDER": 7,
        "ALARM_TYPE": "Toolbar",
        "ROW_TYPE": "",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Print",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Image",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"20\" y=\"10\" width=\"40\" height=\"18\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"4\" stroke-linejoin=\"round\" /><rect x=\"10\" y=\"28\" width=\"60\" height=\"26\" rx=\"3\" ry=\"3\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"4\" stroke-linejoin=\"round\" /><circle cx=\"60\" cy=\"38\" r=\"3\" fill=\"#4CAF50\" /><rect x=\"20\" y=\"50\" width=\"40\" height=\"22\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"4\" stroke-linejoin=\"round\" /><line x1=\"26\" y1=\"58\" x2=\"54\" y2=\"58\" stroke=\"#000000\" stroke-width=\"3\" stroke-linecap=\"round\" /><line x1=\"26\" y1=\"64\" x2=\"54\" y2=\"64\" stroke=\"#000000\" stroke-width=\"3\" stroke-linecap=\"round\" /></svg>",
        "CAPTION": "Print",
        "SAMPLE": "",
        "TOOLTIP": "Print"
      }
    ],
    "total": 7
  },
  "StatusBar":{
  "data": [
    {
      "COLUMN_ID": 6457,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 1,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Server Status Connectd",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"40\" height=\"80\" viewBox=\"0 0 40 80\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"5\" y=\"5\" width=\"30\" height=\"70\" rx=\"8\" ry=\"8\" fill=\"#000000\" />  <!-- Green light (only the active one is shown bright) --><circle cx=\"20\" cy=\"60\" r=\"10\" fill=\"#00FF00\" /></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Connected"
    },
    {
      "COLUMN_ID": 6458,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 1,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Server Status Connectd",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"40\" height=\"80\" viewBox=\"0 0 40 80\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"5\" y=\"5\" width=\"30\" height=\"70\" rx=\"8\" ry=\"8\" fill=\"#000000\" />  <!-- Green light (only the active one is shown bright) --><circle cx=\"20\" cy=\"60\" r=\"10\" fill=\"#00FF00\" /></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Connected"
    },
    {
      "COLUMN_ID": 6459,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 2,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "N",
      "SHOW_COLUMN_FIELD": "Server Status Disconnectd",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"40\" height=\"80\" viewBox=\"0 0 40 80\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"5\" y=\"5\" width=\"30\" height=\"70\" rx=\"8\" ry=\"8\" fill=\"#000000\" /><circle cx=\"20\" cy=\"20\" r=\"10\" fill=\"#FF0000\" /></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Disconnectd"
    },
    {
      "COLUMN_ID": 6460,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 2,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "N",
      "SHOW_COLUMN_FIELD": "Server Status Disconnectd",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"40\" height=\"80\" viewBox=\"0 0 40 80\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"5\" y=\"5\" width=\"30\" height=\"70\" rx=\"8\" ry=\"8\" fill=\"#000000\" /><circle cx=\"20\" cy=\"20\" r=\"10\" fill=\"#FF0000\" /></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Disconnectd"
    },
    {
      "COLUMN_ID": 6461,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 3,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Alarm Queue",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "",
      "IMAGE_ICON": "",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Indicates if the limitexceeded 2000 events or if a refresh should be performed"
    },
    {
      "COLUMN_ID": 6462,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 3,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Alarm Queue",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "",
      "IMAGE_ICON": "",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Indicates if the limitexceeded 2000 events or if a refresh should be performed"
    },
    {
      "COLUMN_ID": 6463,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 4,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "In Alarm and Unacknowledged",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 12 C31 12 26 22 26 34 L26 48 C26 52 23 54 18 56 L62 56 C57 54 54 52 54 48 L54 34 C54 22 49 12 40 12 Z\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"8\" r=\"3\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"62\" r=\"6\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Number of In Alarm and Unacknowledged alarms"
    },
    {
      "COLUMN_ID": 6464,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 4,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "In Alarm and Unacknowledged",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 12 C31 12 26 22 26 34 L26 48 C26 52 23 54 18 56 L62 56 C57 54 54 52 54 48 L54 34 C54 22 49 12 40 12 Z\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"8\" r=\"3\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"62\" r=\"6\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Number of In Alarm and Unacknowledged alarms"
    },
    {
      "COLUMN_ID": 6465,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 5,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "In Alarm and Acknowledged",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 6 C33 6 29 14 29 24 L29 35 C29 38 27 40 23 41 L57 41 C53 40 51 38 51 35 L51 24 C51 14 47 6 40 6 Z\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"3\" r=\"2.5\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"46\" r=\"4.5\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><path d=\"M15 78 L32 95 L65 60\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20 80 L33 92 L60 65\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Number of In Alarm and Acknowledged alarms"
    },
    {
      "COLUMN_ID": 6466,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 5,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "In Alarm and Acknowledged",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 6 C33 6 29 14 29 24 L29 35 C29 38 27 40 23 41 L57 41 C53 40 51 38 51 35 L51 24 C51 14 47 6 40 6 Z\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"3\" r=\"2.5\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"46\" r=\"4.5\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><path d=\"M15 78 L32 95 L65 60\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20 80 L33 92 L60 65\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Number of In Alarm and Acknowledged alarms"
    },
    {
      "COLUMN_ID": 6467,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 6,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Normal and Unacknowledged alarms",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"40\" height=\"40\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 12 C31 12 26 22 26 34 L26 48 C26 52 23 54 18 56 L62 56 C57 54 54 52 54 48 L54 34 C54 22 49 12 40 12 Z\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"8\" r=\"3\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"62\" r=\"6\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Number of Normal and Unacknowledged alarms"
    },
    {
      "COLUMN_ID": 6468,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 6,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Normal and Unacknowledged alarms",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"40\" height=\"40\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 12 C31 12 26 22 26 34 L26 48 C26 52 23 54 18 56 L62 56 C57 54 54 52 54 48 L54 34 C54 22 49 12 40 12 Z\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"8\" r=\"3\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"62\" r=\"6\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Number of Normal and Unacknowledged alarms"
    },
    {
      "COLUMN_ID": 6469,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 7,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Event Active",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M50 5 L15 45 L37.5 45 L30 75 L65 35 L42.5 35 L50 5 Z\" fill=\"#000000\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Number of Event Active alarms"
    },
    {
      "COLUMN_ID": 6470,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 7,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Event Active",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M50 5 L15 45 L37.5 45 L30 75 L65 35 L42.5 35 L50 5 Z\" fill=\"#000000\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Number of Event Active alarms"
    },
    {
      "COLUMN_ID": 6471,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 8,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Alarm Fault",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><circle cx=\"40\" cy=\"40\" r=\"36\" fill=\"#FFD700\" stroke=\"#000000\" stroke-width=\"3\"/><path d=\"M30 30 C30 22 36 18 40 18 C46 18 52 22 52 30 C52 36 47 38 43 42 C41 44 40 46 40 50\" fill=\"none\" stroke=\"#000000\" stroke-width=\"6\" stroke-linecap=\"round\"/><circle cx=\"40\" cy=\"60\" r=\"4\" fill=\"#000000\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Number of faults for all items"
    },
    {
      "COLUMN_ID": 6472,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 8,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Alarm Fault",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><circle cx=\"40\" cy=\"40\" r=\"36\" fill=\"#FFD700\" stroke=\"#000000\" stroke-width=\"3\"/><path d=\"M30 30 C30 22 36 18 40 18 C46 18 52 22 52 30 C52 36 47 38 43 42 C41 44 40 46 40 50\" fill=\"none\" stroke=\"#000000\" stroke-width=\"6\" stroke-linecap=\"round\"/><circle cx=\"40\" cy=\"60\" r=\"4\" fill=\"#000000\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Number of faults for all items"
    },
    {
      "COLUMN_ID": 6473,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 9,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Ignore Unknown Messages",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"200\" height=\"120\" viewBox=\"0 0 200 120\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"10\" y=\"20\" width=\"70\" height=\"50\" rx=\"3\" ry=\"3\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"3\"/><path d=\"M10 23 L45 48 L80 23\" fill=\"none\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><rect x=\"50\" y=\"35\" width=\"70\" height=\"50\" rx=\"3\" ry=\"3\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"3\"/><path d=\"M50 38 L85 63 L120 38\" fill=\"none\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"100\" cy=\"60\" r=\"19\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><line x1=\"83\" y1=\"60\" x2=\"117\" y2=\"60\" stroke=\"#FFFFFF\" stroke-width=\"4\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Ignore Unknown alarm messages"
    },
    {
      "COLUMN_ID": 6474,
      "SHAPE_ID": 1768,
      "ROW_ORDER": 9,
      "ALARM_TYPE": "Status Bar Panel",
      "ROW_TYPE": "Icon",
      "SHOW_COLUMN_BUTTON_PANEL": "Y",
      "SHOW_COLUMN_FIELD": "Ignore Unknown Messages",
      "HEADING_TEXT": "",
      "WIDTH": "",
      "ALIGN": "",
      "FORMAT": "Icon",
      "IMAGE_ICON": "<svg width=\"200\" height=\"120\" viewBox=\"0 0 200 120\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"10\" y=\"20\" width=\"70\" height=\"50\" rx=\"3\" ry=\"3\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"3\"/><path d=\"M10 23 L45 48 L80 23\" fill=\"none\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><rect x=\"50\" y=\"35\" width=\"70\" height=\"50\" rx=\"3\" ry=\"3\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"3\"/><path d=\"M50 38 L85 63 L120 38\" fill=\"none\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"100\" cy=\"60\" r=\"19\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><line x1=\"83\" y1=\"60\" x2=\"117\" y2=\"60\" stroke=\"#FFFFFF\" stroke-width=\"4\"/></svg>",
      "CAPTION": "",
      "SAMPLE": "",
      "TOOLTIP": "Ignore Unknown alarm messages"
    }
  ],
  "total": 18
},
  "states": {
    "data": [
      {
        "STATE_ID": 1636,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "Y",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 12 C31 12 26 22 26 34 L26 48 C26 52 23 54 18 56 L62 56 C57 54 54 52 54 48 L54 34 C54 22 49 12 40 12 Z\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"8\" r=\"3\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"62\" r=\"6\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/></svg>",
        "EVENT_TYPE": "In Alarm Unacknowledged",
        "PRIORITY": "Urgent",
        "TEXT_COLOR": "#D70040",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "Y",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 almost empty"
      },
      {
        "STATE_ID": 1637,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "High",
        "TEXT_COLOR": "#FF8C00",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 level low"
      },
      {
        "STATE_ID": 1638,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Medium",
        "TEXT_COLOR": "#FFD580",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 valve 1 close time exceeded"
      },
      {
        "STATE_ID": 1639,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Low",
        "TEXT_COLOR": "#3A753A",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 level less than 0."
      },
      {
        "STATE_ID": 1640,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "Y",
        "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 6 C33 6 29 14 29 24 L29 35 C29 38 27 40 23 41 L57 41 C53 40 51 38 51 35 L51 24 C51 14 47 6 40 6 Z\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"3\" r=\"2.5\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"46\" r=\"4.5\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><path d=\"M15 78 L32 95 L65 60\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20 80 L33 92 L60 65\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
        "EVENT_TYPE": "In Alarm Acknowledged",
        "PRIORITY": "Urgent",
        "TEXT_COLOR": "#D70040",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 almost empty"
      },
      {
        "STATE_ID": 1641,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "High",
        "TEXT_COLOR": "#FF8C00",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 level low"
      },
      {
        "STATE_ID": 1642,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Medium",
        "TEXT_COLOR": "#FFD580",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 valve 1 close time exceeded"
      },
      {
        "STATE_ID": 1643,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Low",
        "TEXT_COLOR": "#3A753A",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 level less than 0."
      },
      {
        "STATE_ID": 1644,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "Y",
        "IMAGE_ICON": "<svg width=\"40\" height=\"40\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 12 C31 12 26 22 26 34 L26 48 C26 52 23 54 18 56 L62 56 C57 54 54 52 54 48 L54 34 C54 22 49 12 40 12 Z\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"8\" r=\"3\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"62\" r=\"6\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\"/></svg>",
        "EVENT_TYPE": "Normal Unacknowledged",
        "PRIORITY": "Urgent",
        "TEXT_COLOR": "#3A753A",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 almost empty"
      },
      {
        "STATE_ID": 1645,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "High",
        "TEXT_COLOR": "#3A753A",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 level low"
      },
      {
        "STATE_ID": 1646,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Medium",
        "TEXT_COLOR": "#3A753A",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 valve 1 close time exceeded"
      },
      {
        "STATE_ID": 1647,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Low",
        "TEXT_COLOR": "#3A753A",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 level less than 0."
      },
      {
        "STATE_ID": 1648,
        "SHAPE_ID": 1755,
        "SHOW_EVENT_TYPE": "Y",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M50 5 L15 45 L37.5 45 L30 75 L65 35 L42.5 35 L50 5 Z\" fill=\"#000000\"/></svg>",
        "EVENT_TYPE": "Event Active",
        "PRIORITY": "Event",
        "TEXT_COLOR": "#57B9FF",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "",
        "SAMPLE": "Mixing Tank1 Filling"
      }
    ],
    "total": 13
  },
  "sort": {
    "SORT_ID": 3,
    "SHAPE_ID": 1755,
    "SORT_BY_FIELD": "Event Time",
    "SORT_BY_FIELD_ASC_DESC": "ASC",
    "THEN_BY": "none",
    "THEN_BY_FIELD_ASC_DESC": "ASC",
    "THEN_BY_2": "none",
    "THEN_BY_2_FIELD_ASC_DESC": "ASC"
  },
  "behavior": {
    "BEHAVIOR_ID": 70,
    "SHAPE_ID": 1755,
    "ALLOW_COLUMNS_RESIZED": "Y",
    "ALLOW_SORTING_CLICK_HEADINGS": "Y",
    "DISPLAY_CONTEXT_MENU": "Y",
    "ROW_DOUBLE_CLICK_ACTION": "No Action",
    "ALLOW_DETAIL_PANE_HEIGHT_ADJUSTED": "Y",
    "DISPLAY_ERRORS_OPERATOR_ACTION_DIALOG": "N",
    "SHOW_OUT_OF_SCOPE_ALARM_OCCURRENCE": "Y"
  }
};
