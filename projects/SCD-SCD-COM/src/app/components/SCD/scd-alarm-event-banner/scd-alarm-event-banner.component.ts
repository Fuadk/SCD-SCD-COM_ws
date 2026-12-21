import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { BannerAction, ScdAlarmEventScdScdAlarmEventGridGridComponent, bannerProperties } from '../scd-scd-alarm-event-grid/scd-scd-alarm-event-grid.component';
import { bannerRowCount } from '../scd-alarm-event-summary/summary-model';

/**
 * The Alarm and Event Banner: the grid of the Alarm and Event Summary (in banner mode) with its status bar underneath. It is set up by
 * bannerProperties (General, Columns, statusBarButton, statusBarPanel, states, sort). While the display is in Edit mode (running = false)
 * no data is shown.
 */
@Component({
  selector: 'app-scd-alarm-event-banner',
  templateUrl: './scd-alarm-event-banner.component.html',
  styleUrls: ['./scd-alarm-event-banner.component.css'],
  standalone: false
})
export class ScdAlarmEventBannerComponent {
  /** The alarms the OPC UA server sent. */
  @Input() public alarms: any[] = [];
  /** False while the display is in Edit mode. */
  @Input() public running = false;
  /** Whether the OPC UA server is connected (status bar). */
  @Input() public connected = true;
  /** The banner properties; the sample when not set. */
  @Input() public properties: any = bannerProperties;

  /** Acknowledge, run a command: left to the screen. */
  @Output() actionOutput: EventEmitter<BannerAction> = new EventEmitter();

  @ViewChild('grid') public grid!: ScdAlarmEventScdScdAlarmEventGridGridComponent;

  public compSelector = 'app-scd-alarm-event-banner';

  /** Height of one row of the list in pixels (the same as in the grid). */
  public static readonly ROW_HEIGHT = 24;

  public get rows(): number {
    return bannerRowCount(this.properties ?? bannerProperties);
  }

  /** The list shows exactly the number of rows of the General tab. */
  public get listHeight(): number {
    return this.rows * ScdAlarmEventBannerComponent.ROW_HEIGHT;
  }

  /** General tab "Maintain selection when focus is lost": when it is off the selection goes when the banner loses the focus. */
  public onFocusOut(event: FocusEvent): void {
    const keep = String((this.properties ?? bannerProperties).General?.MAINTAIN_SELECTION_FOCUS_LOST ?? 'Y').toUpperCase().startsWith('Y');
    const host = event.currentTarget as HTMLElement | null;
    const next = event.relatedTarget as Node | null;
    if (!keep && !(host && next && host.contains(next))) {
      this.grid?.clearSelection();
    }
  }
}
