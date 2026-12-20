import { Component, ElementRef, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { SummaryRow } from './summary-model';
import { summaryProperties } from '../scd-scd-alarm-event-grid/scd-scd-alarm-event-grid.component';

/**
 * The Alarm and Event Summary: a master grid (the alarms of the server) and a form (the detail of the alarm that is clicked).
 * It is set up by the summary properties (appearance, columns, toolBar, states, sort, behavior). While the display is in Edit
 * mode (running = false) no data is shown.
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
  /** The summary properties; the sample of the grid when not set. */
  @Input() public properties: any = summaryProperties;

  @Output() saveTriggerOutput: EventEmitter<any> = new EventEmitter();
  @Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();
  @Input() public set setComponentConfig_Input(_config: any) { /* nothing to take */ }

  public compSelector = 'app-scd-alarm-event-summary';
  public selected: SummaryRow | null = null;
  public detailsShown = true;

  private dragged: number | null = null;
  private drag: { y: number; percent: number; total: number } | null = null;

  constructor(private readonly host: ElementRef<HTMLElement>) {}

  public get detailsHeight(): number {
    if (this.dragged !== null) {
      return this.dragged;
    }
    const percent = Number(this.properties?.appearance?.HEIGHT_PERCENT);
    return Number.isFinite(percent) && percent > 0 && percent < 90 ? percent : 30;
  }

  /** Behavior tab: the height of the details pane can be changed by dragging its top edge. */
  public get canResize(): boolean {
    const v = this.properties?.behavior?.ALLOW_DETAIL_PANE_HEIGHT_ADJUSTED;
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
