import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild } from '@angular/core';
import { SummaryRow, bannerRowCount, logViewerToGridProps } from './summary-model';
import { logViewerProperties } from '../scd-alarm-event-log-viewer/log-viewer-properties';
import { BannerAction, ScdAlarmEventScdScdAlarmEventGridGridComponent, bannerProperties, summaryProperties } from '../scd-scd-alarm-event-grid/scd-scd-alarm-event-grid.component';

/**
 * The one alarm and event component. The input "mode" decides what it is:
 *  - 'summary': a master grid (the alarms of the server) and a form (the detail of the alarm that is clicked), set up by the summary properties;
 *  - 'banner': the grid only, with the number of rows of the General tab and the status bar with its buttons, set up by bannerProperties;
 *  - 'log': the Alarm and Event Log Viewer, the grid with the details pane and a status bar with the number of events, set up by logViewerProperties.
 * While the display is in Edit mode (running = false) no data is shown.
 */
@Component({
  selector: 'app-scd-alarm-event-summary',
  templateUrl: './scd-alarm-event-summary.component.html',
  styleUrls: ['./scd-alarm-event-summary.component.scss'],
  standalone: false
})
export class ScdAlarmEventSummaryComponent {
  /** The alarms the OPC UA server sent. */
  @Input() public alarms: any[] = [];
  /** False while the display is in Edit mode. */
  @Input() public running = false;
  /** Whether the OPC UA server is connected (status bar). */
  @Input() public connected = true;
  /** The setup of the mode (summary properties, bannerProperties or logViewerProperties); the sample of that mode when not set. */
  @Input() public properties: any = null;
  /** 'summary', 'banner' (the grid and its status bar) or 'log' (the Alarm and Event Log Viewer). */
  @Input() public mode: 'summary' | 'banner' | 'log' = 'summary';
  /** Log Viewer: the text of the last panel of the status bar. */
  @Input() public set statusNote(value: string) {
    this._statusNote = value;
    this.filterNote = '';   // a new note of the screen replaces what Edit Filter showed
  }
  public get statusNote(): string { return this._statusNote; }
  private _statusNote = '';
  /** Log Viewer: the display filters of the setup (the two queries GET_SCD_ALARM_DISPLAY_FILTERS_QUERY and ..._CONDITIONS_QUERY). */
  @Input() public displayFilters: any[] = [];
  /** Banner: the Event Subscriptions (alarm names, "*" allowed). None = all alarms are shown. */
  @Input() public eventSubscriptions: string | string[] | null = null;

  /** Banner: acknowledge, run a command (left to the screen). */
  @Output() actionOutput: EventEmitter<BannerAction> = new EventEmitter();
  /** Log Viewer: the toolbar buttons Refresh, Stop and Edit Filter (the screen reads the database). */
  @Output() logCommandOutput: EventEmitter<string> = new EventEmitter();
  /** Log Viewer: what Edit Filter showed in the last panel (the condition of the chosen filter) until the screen sends a new note. */
  public filterNote = '';

  /** The commands of the Log Viewer toolbar: the screen gets them all; Edit Filter also shows the condition of the chosen filter. */
  public onLogCommand(command: string): void {
    if (command === 'Edit Filter') {
      const filter = this.grid?.selectedDisplayFilter;
      this.filterNote = filter ? `${filter.name}: ${filter.whereClause}` : ((this.grid?.filterOptions?.length ?? 0) > 1 ? 'No filter is chosen.' : 'No display filters are set up.');
    }
    this.logCommandOutput.emit(command);
  }
  @Output() saveTriggerOutput: EventEmitter<any> = new EventEmitter();
  @Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();
  @Input() public set setComponentConfig_Input(_config: any) { /* nothing to take */ }

  @ViewChild('grid') public grid!: ScdAlarmEventScdScdAlarmEventGridGridComponent;

  public compSelector = 'app-scd-alarm-event-summary';
  /** Height of one row of the banner list in pixels (the same as in the grid). */
  public static readonly ROW_HEIGHT = 24;
  public selected: SummaryRow | null = null;
  public detailsShown = true;

  private dragged: number | null = null;
  private drag: { y: number; percent: number; total: number } | null = null;

  constructor(private readonly host: ElementRef<HTMLElement>) {}

  public trackPanel(_index: number, item: { key: string }): string { return item.key; }
  public trackButton(_index: number, b: { field: string }): string { return b.field; }

  public get isBanner(): boolean {
    return this.mode === 'banner';
  }

  /** The setup that is used: the one given, or the sample of the mode. */
  public get activeProperties(): any {
    return this.properties ?? (this.mode === 'banner' ? bannerProperties : this.mode === 'log' ? logViewerProperties : summaryProperties);
  }

  /** Banner: the list shows exactly the number of rows of the General tab. */
  public get listHeight(): number {
    return bannerRowCount(this.activeProperties) * ScdAlarmEventSummaryComponent.ROW_HEIGHT;
  }

  /** Banner, General tab "Maintain selection when focus is lost": when it is off the selection goes when the banner loses the focus. */
  public onFocusOut(event: FocusEvent): void {
    if (!this.isBanner) { return; }
    const keep = String(this.activeProperties?.General?.MAINTAIN_SELECTION_FOCUS_LOST ?? 'Y').toUpperCase().startsWith('Y');
    const host = event.currentTarget as HTMLElement | null;
    const next = event.relatedTarget as Node | null;
    if (!keep && !(host && next && host.contains(next))) {
      this.grid?.clearSelection();
    }
  }

  private logSource: any = null;
  private logMapped: any = null;

  /** The names the details pane and its height read: the summary properties, or the Log Viewer setup turned into them. */
  public get detailProps(): any {
    if (this.mode !== 'log') {
      return this.activeProperties;
    }
    const source = this.activeProperties;
    if (this.logSource !== source) {
      this.logSource = source;
      this.logMapped = logViewerToGridProps(source);
    }
    return this.logMapped;
  }

  public get detailsHeight(): number {
    if (this.dragged !== null) {
      return this.dragged;
    }
    const percent = Number(this.detailProps?.appearance?.HEIGHT_PERCENT);
    return Number.isFinite(percent) && percent > 0 && percent < 90 ? percent : 30;
  }

  /** Behavior tab: the height of the details pane can be changed by dragging its top edge. */
  public get canResize(): boolean {
    const v = this.detailProps?.behavior?.ALLOW_DETAIL_PANE_HEIGHT_ADJUSTED;
    return v === undefined || v === null || v === '' || String(v).toUpperCase().startsWith('Y');
  }

  public startResize(event: MouseEvent): void {
    if (!this.canResize) { return; }
    event.preventDefault();
    this.drag = { y: event.clientY, percent: this.detailsHeight, total: this.host.nativeElement.getBoundingClientRect().height || 1 };
  }

  @HostListener('document:mousemove', ['$event'])
  public onResize(event: MouseEvent): void {
    if (!this.drag) { return; }
    const delta = ((this.drag.y - event.clientY) / this.drag.total) * 100;
    this.dragged = Math.min(80, Math.max(8, this.drag.percent + delta));
  }

  @HostListener('document:mouseup')
  public endResize(): void {
    this.drag = null;
  }

  public readCompletedHandler(row: SummaryRow): void {
    this.selected = row ?? null;
  }

  public clearCompletedHandler(_row: any): void {
    this.selected = null;
  }

  public saveCompletedHandler(row: any): void {
    this.saveTriggerOutput.emit(row);
  }

  public onDetailsToggle(shown: boolean): void {
    this.detailsShown = shown;
  }

  public formValidationChangedMD(valid: boolean, _form: number): void {
    this.formValidationChangedOutput.emit(valid);
  }

  public onComponentConfig_Output(config: any): void {
    if (config !== undefined) {
      this.setComponentConfig_Output.emit(config);
    }
  }
}
