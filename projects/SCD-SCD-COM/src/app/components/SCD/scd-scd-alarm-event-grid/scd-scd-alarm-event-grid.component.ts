import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { SortDescriptor } from '@progress/kendo-data-query';
import { DisplayFilter, LOG_FIELDS, SUMMARY_FIELDS, SummaryRow, bannerRowCount, bannerToGridProps, fontStyle, formatSummaryTime, logRowOf, logViewerToGridProps, parseDisplayFilters, rowMatchesFilter, safeColor, summaryRowOf, svgImage } from '../scd-alarm-event-summary/summary-model';
import { logViewerProperties } from '../scd-alarm-event-log-viewer/log-viewer-properties';

/** What a button of the banner status bar or a row double-click asks the screen to do. */
export interface BannerAction {
  action: 'acknowledge' | 'acknowledgeWithComment' | 'runAlarmCommand' | 'runSummaryCommand';
  rows: SummaryRow[];
  comment?: string;
  command?: string;
}

/**
 * The master grid of the Alarm and Event Summary. It shows the alarms it is given (the ones the OPC UA server sent) and is
 * set up by summaryProperties: appearance, columns, toolBar, states, sort and behavior (the Alarm and Event Summary Properties).
 * While the display is in Edit mode (running = false) no data is shown.
 * With mode = 'banner' the same grid is the Alarm and Event Banner: it is set up by bannerProperties (General, Columns, statusBarButton,
 * statusBarPanel, states, sort), has no toolbar, no column headings and no details pane, and shows only the number of rows of the setup.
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
  /** The setup (summaryProperties, or bannerProperties in banner mode); the sample is used when none is given. */
  @Input() public properties: any = null;
  /** 'summary' (the Alarm and Event Summary), 'banner' (the Alarm and Event Banner) or 'log' (the Alarm and Event Log Viewer). */
  @Input() public mode: 'summary' | 'banner' | 'log' = 'summary';
  /** Log Viewer: the display filters of the setup (the two queries of the Display Filters tab); they make the Filter List. */
  @Input() public displayFilters: any[] = [];
  /** Banner: the Event Subscriptions, the alarm names to show ("*" stands for any text). None = all alarms are shown. */
  @Input() public eventSubscriptions: string | string[] | null = null;

  @Output() readCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() clearCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() saveCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();
  /** The Details Pane button of the toolbar. */
  @Output() detailsToggleOutput: EventEmitter<boolean> = new EventEmitter();
  /** The row double-click action of the Behavior tab (anything but "No Action" and "Alarm Details" is left to the screen). */
  @Output() rowActionOutput: EventEmitter<{ action: string; row: SummaryRow }> = new EventEmitter();
  /** Banner: the status bar buttons (acknowledge, run a command) and the row double-click action. */
  @Output() actionOutput: EventEmitter<BannerAction> = new EventEmitter();
  /** Log Viewer: the toolbar buttons that the screen carries out ('Refresh' reads the database again, 'Stop' stops reading, 'Edit Filter'). */
  @Output() logCommandOutput: EventEmitter<string> = new EventEmitter();

  /** Kept for the parent screens that send a componentConfig; the grid has nothing to take from it. */
  @Input() public set setComponentConfig_Input(_config: any) { /* nothing to take */ }

  public readonly sample = summaryProperties;
  public compSelector = 'app-scd-scd-alarm-event-grid';

  private all: SummaryRow[] = [];
  public view: SummaryRow[] = [];
  public selectedId = '';
  /** Banner: how long a clicked row stays blue before it takes its own colour again. */
  public static readonly HIGHLIGHT_MS = 5000;
  private highlightId = '';
  private highlightTimer: any = null;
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
  /** Banner: the bell is on (Audible Sound Enabled / Disabled buttons). */
  public audible = true;
  private audios: HTMLAudioElement[] = [];
  /** Banner: alarms the operator shelved, with the time they come back. */
  private shelvedUntil = new Map<string, number>();
  private shelveTimers: any[] = [];

  private bannerCache: { source: any; props: any } | null = null;
  private logCache: { source: any; props: any } | null = null;
  public get isBanner(): boolean { return this.mode === 'banner'; }
  public get isLog(): boolean { return this.mode === 'log'; }
  /** Banner and Log Viewer draw the icons of their setup (svg) instead of the built-in ones. */
  public get usesSetupIcons(): boolean { return this.isBanner || this.isLog; }
  /** The setup of the banner as it was given (General, Columns, ...). */
  public get bannerSetup(): any { return this.properties ?? bannerProperties; }
  private get props(): any {
    if (this.isBanner) {
      const source = this.bannerSetup;
      if (this.bannerCache?.source !== source) {
        this.bannerCache = { source, props: bannerToGridProps(source) };
      }
      return this.bannerCache.props;
    }
    if (this.isLog) {
      const source = this.properties ?? logViewerProperties;
      if (this.logCache?.source !== source) {
        this.logCache = { source, props: logViewerToGridProps(source) };
      }
      return this.logCache.props;
    }
    return this.properties ?? this.sample;
  }
  /** Banner: the number of rows that show at once (General tab). */
  public get bannerRows(): number { return bannerRowCount(this.bannerSetup); }
  public get appearance(): any { return this.props.appearance ?? {}; }
  public get behavior(): any { return this.props.behavior ?? {}; }
  private yes(value: any, fallback = true): boolean { return value === undefined || value === null || value === '' ? fallback : String(value).toUpperCase().startsWith('Y'); }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['properties'] || changes['mode']) {
      this.detailsShown = this.yes(this.appearance.DETAILS_PANE_DISPLAYED);
      this.detailsToggleOutput.emit(this.detailsShown);
    }
    if (changes['displayFilters']) {
      this.parsedFilters = parseDisplayFilters(this.displayFilters);
      if (this.filterMode !== 'all' && !this.parsedFilters.some(f => 'f' + f.id === this.filterMode) && this.isLog) {
        this.filterMode = 'all';
      }
      this.recompute();
    }
    if (changes['alarms'] || changes['running'] || changes['properties'] || changes['mode'] || changes['eventSubscriptions']) {
      this.read();
    }
    if (changes['running']) {
      this.running ? this.startBlink() : this.stopBlink();
    }
  }

  ngOnDestroy(): void {
    this.stopBlink();
    clearTimeout(this.highlightTimer);
    this.shelveTimers.forEach(t => clearTimeout(t));
    this.silenceAll();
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
      this.all = (this.alarms ?? []).map(this.isLog ? logRowOf : summaryRowOf);
      if (this.isBanner) {
        this.all = this.subscribed(this.all);
      }
      if (!this.isLog) {
        this.playSounds();
      }
    }
    this.recompute();
  }

  /** The alarms of the Event Subscriptions: the list given to the component, else the one of the setup; all alarms when there is none. */
  private subscribed(rows: SummaryRow[]): SummaryRow[] {
    const given = this.eventSubscriptions ?? this.bannerSetup.EventSubscriptions?.data ?? [];
    const names = (Array.isArray(given) ? given : String(given).split(','))
      .map((n: any) => String(n?.EVENT_SOURCE ?? n ?? '').trim()).filter(Boolean);
    if (!names.length) {
      return rows;
    }
    const patterns = names.map(n => new RegExp('^' + n.split('*').map(part => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$', 'i'));
    return rows.filter(r => patterns.some(p => p.test(r.alarmName) || p.test(r.alarmShortName)));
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
      if (sound && this.audible && typeof Audio !== 'undefined') {
        try {
          const audio = new Audio(sound);
          this.audios.push(audio);
          void audio.play().catch(() => undefined);
        } catch { /* no sound */ }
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

  // The getters of the template build new objects each time. Without these the columns, cells and buttons were thrown away and
  // drawn again on every change detection, and a click that was held for a moment never reached the row.
  public trackColumn(_index: number, col: { field: string }): string { return col.field; }
  public trackField(_index: number, t: any): string { return String(t?.SHOW_COLUMN_FIELD ?? t?.field ?? t?.key); }
  public trackId(_index: number, f: { id: string }): string { return f.id; }

  public get columns(): any[] {
    const rows: any[] = (this.props.columns?.data ?? []).filter((c: any) => this.yes(c.SHOW_COLUMN_BUTTON_PANEL, false));
    return rows
      .map((c: any, index: number) => ({ c, index }))
      .sort((a, b) => (Number(a.c.ROW_ORDER) - Number(b.c.ROW_ORDER)) || (a.index - b.index))
      .map(({ c }) => {
        const key = (this.isLog ? LOG_FIELDS : SUMMARY_FIELDS)[String(c.SHOW_COLUMN_FIELD)] ?? null;
        const icon = key === 'icon-priority' || key === 'icon-state';
        return {
          field: String(c.SHOW_COLUMN_FIELD),
          key,
          icon,
          title: c.HEADING_TEXT || (key === 'icon-priority' ? '!' : key === 'icon-state' ? '\u{1F514}' : String(c.SHOW_COLUMN_FIELD)),
          tip: c.TOOLTIP || String(c.SHOW_COLUMN_FIELD),
          width: Number(c.WIDTH) || 100,
          align: String(c.ALIGN || 'Left').toLowerCase(),
          format: String(c.FORMAT || ''),
          image: svgImage(c.IMAGE_ICON)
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

  /** Log Viewer: the image of a toolbar button (the setup has an svg for it). */
  public toolImage(t: any): string {
    return this.isLog ? svgImage(t?.IMAGE_ICON) : '';
  }

  public get showToolbar(): boolean { return this.yes(this.appearance.TOOLBAR_DISPLAYED); }
  public get showStatusBar(): boolean { return this.yes(this.appearance.STATUS_BAR_DISPLAYED); }

  /** The panels of the status bar (the StatusBar tab): the ones set to Y, in their order, with their count. */
  public get statusItems(): { key: string; icon: string; image: string; tip: string; value: number | null; color: string }[] {
    const n = (kind: string): number => this.all.filter(r => r.stateKind === kind).length;
    const list: any[] = this.props.StatusBar?.data ?? this.props.statusBar?.data ?? [];
    const seen = new Set<string>();
    const out: { key: string; icon: string; image: string; tip: string; value: number | null; color: string }[] = [];
    for (const row of [...list].sort((a, b) => Number(a.ROW_ORDER) - Number(b.ROW_ORDER))) {
      const field = String(row.SHOW_COLUMN_FIELD);
      if (seen.has(field)) { continue; }
      seen.add(field);
      if (!this.yes(row.SHOW_COLUMN_BUTTON_PANEL, false)) { continue; }
      const tip = String(row.TOOLTIP || field);
      const image = this.isBanner ? svgImage(row.IMAGE_ICON) : '';
      if (/connect/i.test(field) && !/disconnect/i.test(field)) {
        if (this.connected) { out.push({ key: 'connected', icon: '\u2691', image, tip, value: null, color: '#2e9e2e' }); }
      } else if (/disconnect/i.test(field)) {
        if (!this.connected) { out.push({ key: 'disconnected', icon: '\u2691', image, tip, value: null, color: '#c00000' }); }
      } else if (/queue/i.test(field)) {
        out.push({ key: 'total', icon: '#', image, tip, value: this.all.length, color: 'inherit' });
      } else if (/in alarm and unack/i.test(field)) {
        out.push({ key: 'unack', icon: '\u{1F514}', image, tip, value: n('inAlarmUnack'), color: '#c00000' });
      } else if (/in alarm and ack/i.test(field)) {
        out.push({ key: 'ack', icon: '\u2713', image, tip, value: n('inAlarmAck'), color: '#000000' });
      } else if (/normal and unack/i.test(field)) {
        out.push({ key: 'normalUnack', icon: '\u{1F514}', image, tip, value: n('normalUnack'), color: '#808080' });
      } else if (/event active/i.test(field)) {
        out.push({ key: 'event', icon: '\u26A1', image, tip, value: n('event'), color: '#808080' });
      } else if (/fault/i.test(field)) {
        out.push({ key: 'fault', icon: '\u26A0', image, tip, value: 0, color: '#808080' });
      } else if (/ignore/i.test(field)) {
        out.push({ key: 'ignored', icon: '?', image, tip, value: 0, color: '#808080' });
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
      '--toolpx': `${this.toolbarIconSize}px`,
      '--rowh': this.isBanner ? '24px' : 'auto'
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
        current = String(s.EVENT_TYPE).trim();
      }
      if (current === type && String(s.PRIORITY) === priority) {
        return s;
      }
    }
    return null;
  }

  /** The event type of the States tab for a state of a row (the Log Viewer calls the events "Active Event" and "Normal Event"). */
  private get stateTypeOf(): Record<string, string> {
    return {
      inAlarmUnack: 'In Alarm Unacknowledged', inAlarmAck: 'In Alarm Acknowledged',
      normalUnack: 'Normal Unacknowledged', normalAck: 'Normal Acknowledged',
      event: this.isLog ? 'Active Event' : 'Event Active', normalEvent: 'Normal Event'
    };
  }

  /**
   * Not acknowledged alarms are red (the most urgent ones with a red background), acknowledged ones black; the colour and
   * blinking of the other states come from the States tab.
   */
  public rowStyle(row: SummaryRow): Record<string, string> {
    const a = this.appearance;
    if (this.isHighlighted(row.ALARM_ID)) {
      return { background: safeColor(a.SELECTION_BACKGROUND_COLOR, '#57B9FF'), color: safeColor(a.SELECTION_FOREGROUND_COLOR, '#ffffff') };
    }
    if (this.isLog) {
      // The States tab gives the colours of each event type and priority.
      const logConfig = this.stateConfig(this.stateTypeOf[row.stateKind], row.priority);
      return { background: safeColor(logConfig?.BACKGROUND_COLOR, safeColor(a.BKG_COLOR_GRID, '#ffffff')), color: safeColor(logConfig?.TEXT_COLOR, '#000000') };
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

  private readonly summaryFilters = [
    { id: 'all', label: 'Not Filtered' }, { id: 'unack', label: 'Not acknowledged' },
    { id: 'ack', label: 'Acknowledged' }, { id: 'inAlarm', label: 'In alarm' }
  ];

  private parsedFilters: DisplayFilter[] = [];

  /** The Filter List of the toolbar. The Log Viewer has "(No Filter)" and the display filters of its setup. */
  public get filterOptions(): { id: string; label: string }[] {
    return this.isLog
      ? [{ id: 'all', label: '(No Filter)' }, ...this.parsedFilters.map(f => ({ id: 'f' + f.id, label: f.name }))]
      : this.summaryFilters;
  }

  /** The filter that is chosen in the Filter List (Log Viewer), with its conditions. */
  public get selectedDisplayFilter(): DisplayFilter | null {
    return this.isLog ? (this.parsedFilters.find(f => 'f' + f.id === this.filterMode) ?? null) : null;
  }

  public get filterLabel(): string {
    return this.filterMode === 'all' ? 'Not Filtered' : (this.filterOptions.find(f => f.id === this.filterMode)?.label ?? 'Not Filtered');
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
    const now = Date.now();
    let rows = this.all.filter(r => {
      if ((this.isBanner || this.isLog) && !this.stateShown(r)) { return false; }
      if ((this.shelvedUntil.get(r.ALARM_ID) ?? 0) > now) { return false; }
      if (this.filterMode === 'unack' && !r.stateKind.endsWith('Unack')) { return false; }
      if (this.filterMode === 'ack' && !r.stateKind.endsWith('Ack')) { return false; }
      if (this.filterMode === 'inAlarm' && !r.stateKind.startsWith('inAlarm')) { return false; }
      if (this.isLog && this.filterMode !== 'all' && !rowMatchesFilter(r, this.selectedDisplayFilter)) { return false; }
      return !find || [r.alarmName, r.message, r.conditionName, r.area, r.serverName, r.userName, r.userComment].some(v => String(v).toLowerCase().includes(find));
    });
    const user = this.userSort[0];
    const setup = this.setupSort();
    rows = rows
      .map((row, index) => ({ row, index }))
      .sort((x, y) => {
        if (user?.field) {
          const diff = this.compare((x.row as any)[user.field], (y.row as any)[user.field]) * (user.dir === 'desc' ? -1 : 1);
          if (diff) { return diff; }
        } else if (this.isLog) {
          // The log: the newest event on top (the times are ISO text, so they sort as text).
          const newest = this.compare(y.row.eventTime, x.row.eventTime);
          if (newest) { return newest; }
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

  // ---- banner: states shown, icons, status bar buttons ----

  /** States tab "Show event type": a state that is not ticked is not shown (the banner). */
  private stateShown(row: SummaryRow): boolean {
    const type = this.stateTypeOf[row.stateKind];
    const config = (this.props.states?.data ?? []).find((s: any) => String(s.EVENT_TYPE ?? '').trim() === type);
    return !config || this.yes(config.SHOW_EVENT_TYPE, true);
  }

  /** The icon of the alarm state of a row (the States tab), else the one of the column. */
  public stateImage(row: SummaryRow, col: any): string {
    const type = this.stateTypeOf[row.stateKind];
    const config = (this.props.states?.data ?? []).find((s: any) => String(s.EVENT_TYPE ?? '').trim() === type && s.IMAGE_ICON);
    return svgImage(config?.IMAGE_ICON) || col.image;
  }

  /** The size of the icons of the status bar (General tab "Button size"). */
  public get buttonSize(): number {
    return Number(/(\d+)\s*x/i.exec(String(this.appearance.ICON_SIZE_STATUS_BAR))?.[1]) || 16;
  }

  public get selectedRow(): SummaryRow | null {
    return this.all.find(r => r.ALARM_ID === this.selectedId) ?? null;
  }

  /** The row that is drawn in the selection colour: the selected one; in the banner only for a few seconds after the click. */
  public isHighlighted(alarmId: string): boolean {
    return !!alarmId && alarmId === (this.isBanner ? this.highlightId : this.selectedId);
  }

  private select(alarmId: string): void {
    this.selectedId = alarmId;
    clearTimeout(this.highlightTimer);
    this.highlightId = alarmId;
    if (this.isBanner) {
      this.highlightTimer = setTimeout(() => { this.highlightId = ''; }, ScdAlarmEventScdScdAlarmEventGridGridComponent.HIGHLIGHT_MS);
    }
  }

  public clearSelection(): void {
    this.selectedId = '';
    this.highlightId = '';
    this.clearCompletedOutput.emit({});
  }

  /** The buttons of the status bar (the statusBarButton tab): the ones set to Y, in their order. */
  public get statusButtons(): { field: string; tip: string; image: string; icon: string; needsAlarm: boolean }[] {
    const list: any[] = this.bannerSetup.statusBarButton?.data ?? [];
    const seen = new Set<string>();
    const icons: Record<string, string> = {
      'Acknowledge': '\u2713', 'Acknowledge with comment': '\u270E', 'Shelve': '\u2261', 'Silence All Alarms': '\u{1F507}',
      'Audible Sound Enabled': '\u{1F50A}', 'Audible Sound Disabled': '\u{1F507}', 'Run Alarm Command': '\u25B6',
      'Run Alarm and Event Summary': '\u2630', 'Refresh': '\u27F3'
    };
    const out: { field: string; tip: string; image: string; icon: string; needsAlarm: boolean }[] = [];
    for (const row of [...list].sort((a, b) => Number(a.ROW_ORDER) - Number(b.ROW_ORDER))) {
      const field = String(row.SHOW_COLUMN_FIELD);
      if (seen.has(field)) { continue; }
      seen.add(field);
      if (!this.yes(row.SHOW_COLUMN_BUTTON_PANEL, false)) { continue; }
      // Only the button that tells the state of the bell shows.
      if ((field === 'Audible Sound Enabled' && !this.audible) || (field === 'Audible Sound Disabled' && this.audible)) { continue; }
      out.push({
        field, tip: String(row.TOOLTIP || field), image: svgImage(row.IMAGE_ICON), icon: icons[field] ?? '',
        needsAlarm: ['Acknowledge', 'Acknowledge with comment', 'Shelve', 'Run Alarm Command'].includes(field)
      });
    }
    return out;
  }

  /** A click on a status bar button. */
  public buttonClick(field: string): void {
    const row = this.selectedRow;
    switch (field) {
      case 'Acknowledge':
        if (row) { this.actionOutput.emit({ action: 'acknowledge', rows: [row] }); }
        break;
      case 'Acknowledge with comment': {
        if (!row) { break; }
        const comment = typeof window !== 'undefined' ? window.prompt('Comment for the acknowledge', '') : '';
        if (comment !== null) { this.actionOutput.emit({ action: 'acknowledgeWithComment', rows: [row], comment }); }
        break;
      }
      case 'Shelve': {
        if (!row) { break; }
        const answer = typeof window !== 'undefined' ? window.prompt('Shelve the alarm for how many minutes?', '10') : null;
        const minutes = Number(answer);
        if (answer !== null && Number.isFinite(minutes) && minutes > 0) { this.shelve(row, minutes); }
        break;
      }
      case 'Silence All Alarms': this.silenceAll(); break;
      case 'Audible Sound Enabled': this.audible = false; this.silenceAll(); break;
      case 'Audible Sound Disabled': this.audible = true; break;
      case 'Run Alarm Command':
        if (row) { this.actionOutput.emit({ action: 'runAlarmCommand', rows: [row] }); }
        break;
      case 'Run Alarm and Event Summary':
        this.actionOutput.emit({ action: 'runSummaryCommand', rows: row ? [row] : [], command: String(this.bannerSetup.General?.COMMAND ?? '') });
        break;
      case 'Refresh': this.refresh(); break;
      default: break;
    }
  }

  /** Hides an alarm for a time; it comes back by itself. */
  public shelve(row: SummaryRow, minutes: number): void {
    const ms = minutes * 60000;
    this.shelvedUntil.set(row.ALARM_ID, Date.now() + ms);
    this.shelveTimers.push(setTimeout(() => this.recompute(), ms + 50));
    this.recompute();
  }

  /** Stops the sounds that are playing. */
  public silenceAll(): void {
    this.audios.forEach(a => { try { a.pause(); } catch { /* nothing playing */ } });
    this.audios = [];
  }

  /** The row double-click action of the General tab. */
  private bannerDoubleClick(action: string, row: SummaryRow): void {
    if (/ack/i.test(action)) {
      this.actionOutput.emit({ action: 'acknowledge', rows: [row] });
    } else if (/summary/i.test(action)) {
      this.actionOutput.emit({ action: 'runSummaryCommand', rows: [row], command: String(this.bannerSetup.General?.COMMAND ?? '') });
    } else if (/command/i.test(action)) {
      this.actionOutput.emit({ action: 'runAlarmCommand', rows: [row] });
    } else {
      this.rowActionOutput.emit({ action, row });
    }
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
    this.select(row.ALARM_ID);
    this.readCompletedOutput.emit(row);
  }

  public onRowDblClick(row: SummaryRow): void {
    const action = String(this.behavior.ROW_DOUBLE_CLICK_ACTION || 'No Action').trim();
    if (!row || /^no action$/i.test(action)) {
      return;
    }
    this.select(row.ALARM_ID);
    this.readCompletedOutput.emit(row);
    if (this.isBanner) {
      this.bannerDoubleClick(action, row);
    } else if (/detail/i.test(action)) {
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
    this.select(row.ALARM_ID);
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

  public rowClass = (context: any): any => ({ 'summary-row': true, 'summary-selected': this.isHighlighted(context?.dataItem?.ALARM_ID) });

  public toolbarClick(name: string): void {
    if (this.isLog && (name === 'Refresh' || name === 'Stop' || name === 'Edit Filter')) {
      // The screen reads the database; the grid only shows what it is given.
      this.logCommandOutput.emit(name);
    }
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
    const font = this.isLog ? fontStyle(this.appearance.FONT_PRINT) : {};
    const fontCss = font['font-family'] || font['font-size'] ? `font-family:${font['font-family'] ?? 'Arial'};font-size:${font['font-size'] ?? '12px'}` : 'font:12px Arial';
    const html = `<table border="1" cellspacing="0" cellpadding="3" style="border-collapse:collapse;${fontCss}"><tr>${cols.map(c => `<th>${esc(c.field)}</th>`).join('')}</tr>${this.view.map(r => `<tr>${cols.map(c => `<td>${esc(this.cell(r, c))}</td>`).join('')}</tr>`).join('')}</table>`;
    const w = window.open('', '_blank', 'width=900,height=600');
    if (w) {
      w.document.write(`<title>${this.isLog ? 'Alarm and Event Log Viewer' : 'Alarm and Event Summary'}</title>${html}`);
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

/**
 * The setup of the Alarm and Event Banner as it is read from the database (sample): General, Columns, statusBarButton,
 * statusBarPanel, states and sort (the tabs of the Alarm and Event Banner Properties).
 */
export const bannerProperties = {
  "General": {
    "GENERAL_ID": 205,
    "SHAPE_ID": 1765,
    "BACKGROUND_COLOR": "#FFFFFF",
    "SELECTED_ITEM_TEXT_COLOR": "#FFFFFF",
    "SELECTED_ITEM_BACKGROUND_COLOR": "#00008B",
    "FONT_AL": "",
    "NUMBER_OF_ROWS": "3",
    "ICON_STYLE": "Classic",
    "ROW_DOUBLE_CLICK_ACTION": "No Action",
    "FONT_SB": "Arial",
    "BUTTON_SIZE": "Small",
    "SAMPLE": "",
    "SHOW_TOOLTIPS": "Y",
    "HIDE_BAR": "N",
    "COMMAND": "",
    "COMMAND_BUTTON": "",
    "DISPLAY_ERROR_OPERATOR_ACTIONS_DIALOG": "Y",
    "MAINTAIN_SELECTION_FOCUS_LOST": "Y"
  },
  "Columns": {
    "data": [
      {
        "COLUMN_ID": 6231,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 1,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6232,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 2,
        "ALARM_TYPE": "Banner",
        "ROW_TYPE": "Number",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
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
        "COLUMN_ID": 6233,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 3,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6234,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 4,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6235,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 5,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6236,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 6,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6237,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 7,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6238,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 8,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6239,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 9,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6240,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 10,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6241,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 11,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6242,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 12,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6243,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 14,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6244,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 14,
        "ALARM_TYPE": "Banner",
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
        "COLUMN_ID": 6245,
        "SHAPE_ID": 1764,
        "ROW_ORDER": 15,
        "ALARM_TYPE": "Banner",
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
  "statusBarButton": {
    "data": [
      {
        "COLUMN_ID": 6417,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 1,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Acknowledge",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M15 78 L32 95 L65 60\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20 80 L33 92 L60 65\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Acknowledge the selected alarm."
      },
      {
        "COLUMN_ID": 6418,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 1,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Acknowledge",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M15 78 L32 95 L65 60\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20 80 L33 92 L60 65\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Acknowledge the selected alarm."
      },
      {
        "COLUMN_ID": 6419,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 2,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Acknowledge with comment",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M10 10 L70 10 L70 70 L10 70 Z\" fill=\"#FFD700\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M22 40 L35 53 L60 25\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M26 42 L36 51 L56 29\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Acknowledge the selected alarm with a comment."
      },
      {
        "COLUMN_ID": 6420,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 2,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Acknowledge with comment",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M10 10 L70 10 L70 70 L10 70 Z\" fill=\"#FFD700\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M22 40 L35 53 L60 25\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M26 42 L36 51 L56 29\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Acknowledge the selected alarm with a comment."
      },
      {
        "COLUMN_ID": 6421,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 3,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Shelve",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"100\" height=\"80\" viewBox=\"0 0 100 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M10 60 L90 60 L82 46 L18 46 Z\" fill=\"#FF8C00\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M10 34 L90 34 L82 20 L18 20 Z\" fill=\"#FF8C00\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Shelve selected alarm for specific time."
      },
      {
        "COLUMN_ID": 6422,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 3,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Shelve",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"100\" height=\"80\" viewBox=\"0 0 100 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M10 60 L90 60 L82 46 L18 46 Z\" fill=\"#FF8C00\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M10 34 L90 34 L82 20 L18 20 Z\" fill=\"#FF8C00\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Shelve selected alarm for specific time."
      },
      {
        "COLUMN_ID": 6423,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 4,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Silence All Alarms",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"120\" height=\"140\" viewBox=\"0 0 120 140\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M50 20 C38 20 32 34 32 50 L32 70 C32 76 28 78 21 82 L79 82 C72 78 68 76 68 70 L68 50 C68 34 62 20 50 20 Z\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"50\" cy=\"14\" r=\"4\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"90\" r=\"8\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"76\" cy=\"78\" r=\"22\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"76\" cy=\"78\" r=\"14\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"2\"/><line x1=\"86\" y1=\"66\" x2=\"66\" y2=\"90\" stroke=\"#FF0000\" stroke-width=\"5\" stroke-linecap=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Silence all the alarms."
      },
      {
        "COLUMN_ID": 6424,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 4,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Silence All Alarms",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"120\" height=\"140\" viewBox=\"0 0 120 140\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M50 20 C38 20 32 34 32 50 L32 70 C32 76 28 78 21 82 L79 82 C72 78 68 76 68 70 L68 50 C68 34 62 20 50 20 Z\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"50\" cy=\"14\" r=\"4\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"90\" r=\"8\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"76\" cy=\"78\" r=\"22\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"76\" cy=\"78\" r=\"14\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"2\"/><line x1=\"86\" y1=\"66\" x2=\"66\" y2=\"90\" stroke=\"#FF0000\" stroke-width=\"5\" stroke-linecap=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Silence all the alarms."
      },
      {
        "COLUMN_ID": 6425,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 5,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Audible Sound Enabled",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"120\" height=\"140\" viewBox=\"0 0 120 140\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M50 20 C38 20 32 34 32 50 L32 70 C32 76 28 78 21 82 L79 82 C72 78 68 76 68 70 L68 50 C68 34 62 20 50 20 Z\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"50\" cy=\"14\" r=\"4\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"90\" r=\"8\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"76\" cy=\"78\" r=\"22\" fill=\"#00AA00\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"76\" cy=\"78\" r=\"15\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"2\"/><path d=\"M60 78 L70 90 L94 62\" fill=\"none\" stroke=\"#000000\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Audible Sound for the bell is Enabled."
      },
      {
        "COLUMN_ID": 6426,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 5,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Audible Sound Enabled",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"120\" height=\"140\" viewBox=\"0 0 120 140\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M50 20 C38 20 32 34 32 50 L32 70 C32 76 28 78 21 82 L79 82 C72 78 68 76 68 70 L68 50 C68 34 62 20 50 20 Z\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"50\" cy=\"14\" r=\"4\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"90\" r=\"8\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"76\" cy=\"78\" r=\"22\" fill=\"#00AA00\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"76\" cy=\"78\" r=\"15\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"2\"/><path d=\"M60 78 L70 90 L94 62\" fill=\"none\" stroke=\"#000000\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Audible Sound for the bell is Enabled."
      },
      {
        "COLUMN_ID": 6427,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 6,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Audible Sound Disabled",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"120\" height=\"140\" viewBox=\"0 0 120 140\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M50 20 C38 20 32 34 32 50 L32 70 C32 76 28 78 21 82 L79 82 C72 78 68 76 68 70 L68 50 C68 34 62 20 50 20 Z\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"50\" cy=\"14\" r=\"4\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"90\" r=\"8\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"76\" cy=\"78\" r=\"22\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><line x1=\"58\" y1=\"78\" x2=\"94\" y2=\"78\" stroke=\"#FFFFFF\" stroke-width=\"5\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Audible Sound for the bell is Disabled."
      },
      {
        "COLUMN_ID": 6428,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 6,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "N",
        "SHOW_COLUMN_FIELD": "Audible Sound Disabled",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"120\" height=\"140\" viewBox=\"0 0 120 140\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M50 20 C38 20 32 34 32 50 L32 70 C32 76 28 78 21 82 L79 82 C72 78 68 76 68 70 L68 50 C68 34 62 20 50 20 Z\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"50\" cy=\"14\" r=\"4\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"90\" r=\"8\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"76\" cy=\"78\" r=\"22\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><line x1=\"58\" y1=\"78\" x2=\"94\" y2=\"78\" stroke=\"#FFFFFF\" stroke-width=\"5\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Audible Sound for the bell is Disabled."
      },
      {
        "COLUMN_ID": 6429,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 7,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Run Alarm Command",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"10\" y=\"15\" width=\"60\" height=\"10\" rx=\"3\" ry=\"3\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"2\"/><rect x=\"10\" y=\"25\" width=\"60\" height=\"65\" rx=\"3\" ry=\"3\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"2\"/><path d=\"M40 38 C34 38 30 44 30 52 L30 62 C30 65 28 66 25 68 L55 68 C52 66 50 65 50 62 L50 52 C50 44 46 38 40 38 Z\" fill=\"#00AA00\" stroke=\"#000000\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"35\" r=\"2.5\" fill=\"#00AA00\" stroke=\"#000000\" stroke-width=\"2\"/><circle cx=\"40\" cy=\"72\" r=\"4\" fill=\"#00AA00\" stroke=\"#000000\" stroke-width=\"2\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Run the alarm command associated with the selected alarm."
      },
      {
        "COLUMN_ID": 6430,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 7,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Run Alarm Command",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"10\" y=\"15\" width=\"60\" height=\"10\" rx=\"3\" ry=\"3\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"2\"/><rect x=\"10\" y=\"25\" width=\"60\" height=\"65\" rx=\"3\" ry=\"3\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"2\"/><path d=\"M40 38 C34 38 30 44 30 52 L30 62 C30 65 28 66 25 68 L55 68 C52 66 50 65 50 62 L50 52 C50 44 46 38 40 38 Z\" fill=\"#00AA00\" stroke=\"#000000\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"35\" r=\"2.5\" fill=\"#00AA00\" stroke=\"#000000\" stroke-width=\"2\"/><circle cx=\"40\" cy=\"72\" r=\"4\" fill=\"#00AA00\" stroke=\"#000000\" stroke-width=\"2\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Run the alarm command associated with the selected alarm."
      },
      {
        "COLUMN_ID": 6431,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 8,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Run Alarm and Event Summary",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"10\" y=\"15\" width=\"60\" height=\"10\" rx=\"3\" ry=\"3\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"2\"/><rect x=\"10\" y=\"25\" width=\"60\" height=\"65\" rx=\"3\" ry=\"3\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"2\"/><path d=\"M44 38 C38 38 34 44 34 52 L34 62 C34 65 32 66 29 68 L59 68 C56 66 54 65 54 62 L54 52 C54 44 50 38 44 38 Z\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"44\" cy=\"35\" r=\"2.5\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"2\"/><circle cx=\"44\" cy=\"72\" r=\"4\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"2\"/><path d=\"M16 55 L24 65 L36 48\" fill=\"none\" stroke=\"#000000\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Run alarm and event summary command."
      },
      {
        "COLUMN_ID": 6432,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 8,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Run Alarm and Event Summary",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"10\" y=\"15\" width=\"60\" height=\"10\" rx=\"3\" ry=\"3\" fill=\"#808080\" stroke=\"#000000\" stroke-width=\"2\"/><rect x=\"10\" y=\"25\" width=\"60\" height=\"65\" rx=\"3\" ry=\"3\" fill=\"#FFFFFF\" stroke=\"#000000\" stroke-width=\"2\"/><path d=\"M44 38 C38 38 34 44 34 52 L34 62 C34 65 32 66 29 68 L59 68 C56 66 54 65 54 62 L54 52 C54 44 50 38 44 38 Z\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"44\" cy=\"35\" r=\"2.5\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"2\"/><circle cx=\"44\" cy=\"72\" r=\"4\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"2\"/><path d=\"M16 55 L24 65 L36 48\" fill=\"none\" stroke=\"#000000\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Run alarm and event summary command."
      },
      {
        "COLUMN_ID": 6433,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 9,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Refresh",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M52 20 A20 20 0 0 0 28 20\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"7\" stroke-linecap=\"round\"/><polygon points=\"52,10 52,30 64,20\" fill=\"#00AA00\"/><path d=\"M28 60 A20 20 0 0 0 52 60\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"7\" stroke-linecap=\"round\"/><polygon points=\"28,70 28,50 16,60\" fill=\"#00AA00\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Refresh alarm list."
      },
      {
        "COLUMN_ID": 6434,
        "SHAPE_ID": 1767,
        "ROW_ORDER": 9,
        "ALARM_TYPE": "Status Bar Button",
        "ROW_TYPE": "Icon",
        "SHOW_COLUMN_BUTTON_PANEL": "Y",
        "SHOW_COLUMN_FIELD": "Refresh",
        "HEADING_TEXT": "",
        "WIDTH": "",
        "ALIGN": "",
        "FORMAT": "Icon",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M52 20 A20 20 0 0 0 28 20\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"7\" stroke-linecap=\"round\"/><polygon points=\"52,10 52,30 64,20\" fill=\"#00AA00\"/><path d=\"M28 60 A20 20 0 0 0 52 60\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"7\" stroke-linecap=\"round\"/><polygon points=\"28,70 28,50 16,60\" fill=\"#00AA00\"/></svg>",
        "CAPTION": "",
        "SAMPLE": "",
        "TOOLTIP": "Refresh alarm list."
      }
    ],
    "total": 18
  },
  "statusBarPanel": {
    "data": [
      {
        "COLUMN_ID": 6399,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6400,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6401,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6402,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6403,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6404,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6405,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6406,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6407,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6408,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6409,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6410,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6411,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6412,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6413,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6414,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6415,
        "SHAPE_ID": 1767,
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
        "COLUMN_ID": 6416,
        "SHAPE_ID": 1767,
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
        "STATE_ID": 1755,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "Y",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 12 C31 12 26 22 26 34 L26 48 C26 52 23 54 18 56 L62 56 C57 54 54 52 54 48 L54 34 C54 22 49 12 40 12 Z\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"8\" r=\"3\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"62\" r=\"6\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/></svg>",
        "EVENT_TYPE": "In Alarm Unacknowledged",
        "PRIORITY": "Urgent",
        "TEXT_COLOR": "#D70040",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "Y",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 almost empty"
      },
      {
        "STATE_ID": 1756,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "High",
        "TEXT_COLOR": "#FF8C00",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 level low"
      },
      {
        "STATE_ID": 1757,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Medium",
        "TEXT_COLOR": "#FFD580",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 valve 1 close time exceeded"
      },
      {
        "STATE_ID": 1758,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Low",
        "TEXT_COLOR": "#3A753A",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 level less than 0."
      },
      {
        "STATE_ID": 1759,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "Y",
        "IMAGE_ICON": "<svg width=\"80\" height=\"100\" viewBox=\"0 0 80 100\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 6 C33 6 29 14 29 24 L29 35 C29 38 27 40 23 41 L57 41 C53 40 51 38 51 35 L51 24 C51 14 47 6 40 6 Z\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"3\" r=\"2.5\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"46\" r=\"4.5\" fill=\"#FF0000\" stroke=\"#000000\" stroke-width=\"3\"/><path d=\"M15 78 L32 95 L65 60\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20 80 L33 92 L60 65\" fill=\"none\" stroke=\"#00AA00\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
        "EVENT_TYPE": "In Alarm Acknowledged",
        "PRIORITY": "Urgent",
        "TEXT_COLOR": "#D70040",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "Y",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 almost empty"
      },
      {
        "STATE_ID": 1760,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "High",
        "TEXT_COLOR": "#FF8C00",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 level low"
      },
      {
        "STATE_ID": 1761,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Medium",
        "TEXT_COLOR": "#FFD580",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 valve 1 close time exceeded"
      },
      {
        "STATE_ID": 1762,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Low",
        "TEXT_COLOR": "#3A753A",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 level less than 0."
      },
      {
        "STATE_ID": 1763,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "Y",
        "IMAGE_ICON": "<svg width=\"40\" height=\"40\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M40 12 C31 12 26 22 26 34 L26 48 C26 52 23 54 18 56 L62 56 C57 54 54 52 54 48 L54 34 C54 22 49 12 40 12 Z\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"8\" r=\"3\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\"/><circle cx=\"40\" cy=\"62\" r=\"6\" fill=\"#ADD8E6\" stroke=\"#000000\" stroke-width=\"3\"/></svg>",
        "EVENT_TYPE": "Normal Unacknowledged",
        "PRIORITY": "Urgent",
        "TEXT_COLOR": "#D70040",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "Y",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 almost empty"
      },
      {
        "STATE_ID": 1764,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "High",
        "TEXT_COLOR": "#FF8C00",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 level low"
      },
      {
        "STATE_ID": 1765,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Medium",
        "TEXT_COLOR": "#FFD580",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 valve 1 close time exceeded"
      },
      {
        "STATE_ID": 1766,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "",
        "IMAGE_ICON": "",
        "EVENT_TYPE": "",
        "PRIORITY": "Low",
        "TEXT_COLOR": "#3A753A",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "N",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 level less than 0."
      },
      {
        "STATE_ID": 1767,
        "SHAPE_ID": 1764,
        "SHOW_EVENT_TYPE": "Y",
        "IMAGE_ICON": "<svg width=\"80\" height=\"80\" viewBox=\"0 0 80 80\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M50 5 L15 45 L37.5 45 L30 75 L65 35 L42.5 35 L50 5 Z\" fill=\"#000000\"/></svg>",
        "EVENT_TYPE": "Event Active",
        "PRIORITY": "Event",
        "TEXT_COLOR": "#57B9FF",
        "BACKGROUND_COLOR": "#FFFFFF",
        "BLINK": "Y",
        "SOUND": "N",
        "SAMPLE": "Mixing Tank1 Filling"
      }
    ],
    "total": 13
  },
  "sort": {
    "SORT_ID": 12,
    "SHAPE_ID": 1764,
    "SORT_BY_FIELD": "Event Time",
    "SORT_BY_FIELD_ASC_DESC": "ASC",
    "THEN_BY": "none",
    "THEN_BY_FIELD_ASC_DESC": "ASC",
    "THEN_BY_2": "none",
    "THEN_BY_2_FIELD_ASC_DESC": "ASC"
  }
};
