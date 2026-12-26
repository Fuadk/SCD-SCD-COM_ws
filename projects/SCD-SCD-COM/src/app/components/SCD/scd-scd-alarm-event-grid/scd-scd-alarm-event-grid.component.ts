import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { SortDescriptor } from '@progress/kendo-data-query';
import { BannerAction, DisplayFilter, LOG_FIELDS, SUMMARY_FIELDS, SummaryRow, parseSubscriptions, rowMatchesSubscriptions, bannerRowCount, bannerToGridProps, fontStyle, formatSummaryTime, logRowOf, logViewerToGridProps, parseDisplayFilters, rowMatchesFilter, safeColor, summaryRowOf, svgImage } from '../scd-alarm-event-summary/summary-model';

/**
 * The master grid of the Alarm and Event Summary. It shows the alarms it is given (the ones the OPC UA server sent) and is
 * set up by its properties: appearance, columns, toolBar, states, sort and behavior (the Alarm and Event Summary Properties).
 * While the display is in Edit mode (running = false) no data is shown.
 * With mode = 'banner' the same grid is the Alarm and Event Banner: it is set up by its properties (General, Columns, statusBarButton,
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
  /** The setup of the shape, built from its SCD tables (buildAlarmProperties). */
  @Input() public properties: any = null;
  /** 'summary' (the Alarm and Event Summary), 'banner' (the Alarm and Event Banner) or 'log' (the Alarm and Event Log Viewer). */
  @Input() public mode: 'summary' | 'banner' | 'log' = 'summary';
  /** Log Viewer: the display filters of the setup (the two queries of the Display Filters tab); they make the Filter List. */
  @Input() public displayFilters: any[] = [];
  /** Event Subscriptions typed in the properties (event sources or criteria); when empty the ones of the setup are used. */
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

  public compSelector = 'app-scd-scd-alarm-event-grid';

  private all: SummaryRow[] = [];
  public view: SummaryRow[] = [];
  public selectedId = '';
  /** Banner: how long a clicked row stays blue before it takes its own colour again. */
  public static readonly HIGHLIGHT_MS = 5000;
  private highlightId = '';
  private highlightTimer: any = null;
  /** The alarm of the selected row: the server can raise it again as a new occurrence with a new id. */
  private selectedKey = '';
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

  private readonly empty: any = {};
  private bannerCache: { source: any; props: any } | null = null;
  private logCache: { source: any; props: any } | null = null;
  public get isBanner(): boolean { return this.mode === 'banner'; }
  public get isLog(): boolean { return this.mode === 'log'; }
  /** Banner and Log Viewer draw the icons of their setup (svg) instead of the built-in ones. */
  public get usesSetupIcons(): boolean { return this.isBanner || this.isLog; }
  /** The setup of the banner as it was given (General, Columns, ...). */
  public get bannerSetup(): any { return this.properties ?? this.empty; }
  private get props(): any {
    if (this.isBanner) {
      const source = this.bannerSetup;
      if (this.bannerCache?.source !== source) {
        this.bannerCache = { source, props: bannerToGridProps(source) };
      }
      return this.bannerCache.props;
    }
    if (this.isLog) {
      const source = this.properties ?? this.empty;
      if (this.logCache?.source !== source) {
        this.logCache = { source, props: logViewerToGridProps(source) };
      }
      return this.logCache.props;
    }
    return this.properties ?? this.empty;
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
      if (!this.isLog) {
        this.all = this.subscribed(this.all);
        this.playSounds();
      }
    }
    this.recompute();
  }

  /** The alarms of the Event Subscriptions: the ones typed in the properties, else the ones of the setup; all when there are none. */
  private subscribed(rows: SummaryRow[]): SummaryRow[] {
    const typed = this.eventSubscriptions;
    const given = typed && typed.length ? typed : (this.properties?.EventSubscriptions?.data ?? []);
    const subscriptions = parseSubscriptions(given);
    return rows.filter(r => rowMatchesSubscriptions(r, subscriptions));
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
    // The selected alarm was raised again: the selection (and what is left of the blue time) goes to the new occurrence.
    if (!this.isLog && this.selectedId && !rows.some(r => r.ALARM_ID === this.selectedId)) {
      const again = rows.find(r => this.alarmKey(r) === this.selectedKey);
      if (again) {
        if (this.highlightId === this.selectedId) { this.highlightId = again.ALARM_ID; }
        this.selectedId = again.ALARM_ID;
        this.readCompletedOutput.emit(again);
      }
    }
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

  private alarmKey(row: SummaryRow): string { return `${row.serverName}|${row.alarmName}|${row.conditionName}`; }

  private select(alarmId: string): void {
    this.selectedId = alarmId;
    const row = this.all.find(r => r.ALARM_ID === alarmId);
    this.selectedKey = row ? this.alarmKey(row) : '';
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
