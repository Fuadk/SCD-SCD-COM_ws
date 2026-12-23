import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SummaryRow, formatSummaryTime, safeColor, fontStyle } from '../scd-alarm-event-summary/summary-model';

/** The detail of the Alarm and Event Summary: every field of the alarm that is clicked in the grid. */
@Component({
  selector: 'app-scd-scd-alarm-event-form',
  templateUrl: './scd-scd-alarm-event-form.component.html',
  styleUrls: ['./scd-scd-alarm-event-form.component.scss'],
  standalone: false
})
export class ScdAlarmEventScdScdAlarmEventFormFormComponent {
  /** The alarm (a row of the grid); nothing shown when it is not set. */
  @Input() public detail_Input: SummaryRow | null | undefined = null;
  /** The setup of the summary; its Appearance tab gives the colours of the details pane. */
  @Input() public properties: any = null;
  /** 'log' = the details pane of the Alarm and Event Log Viewer. */
  @Input() public mode: 'summary' | 'log' = 'summary';
  @Output() formValidationChangedOutput: EventEmitter<boolean> = new EventEmitter();
  @Output() saveCompletedOutput: EventEmitter<any> = new EventEmitter();
  @Output() setComponentConfig_Output: EventEmitter<any> = new EventEmitter();
  @Input() public set setComponentConfig_Input(_config: any) { /* nothing to take */ }

  public get style(): Record<string, string> {
    const a = this.properties?.appearance ?? {};
    return { color: safeColor(a.TEXT_COLOR_DP, '#000000'), background: safeColor(a.BKG_COLOR_DP, '#ffffff'), ...fontStyle(a.FONT_DP) };
  }

  private time(value: string): string {
    return formatSummaryTime(value, 'Short Date + Time');
  }

  /** The left and right column of the pane (the order of the FactoryTalk details pane). */
  public get columns(): { label: string; value: string }[][] {
    const r = this.detail_Input;
    if (!r) {
      return [[], []];
    }
    if (this.mode === 'log') {
      return [
        [
          { label: 'Priority:', value: r.priority },
          { label: 'Alarm State:', value: r.stateText },
          { label: 'Event Time:', value: this.time(r.eventTime) },
          { label: 'Condition Name:', value: r.conditionName },
          { label: 'Event Source:', value: r.alarmName },
          { label: 'Message:', value: r.message },
          { label: 'Severity:', value: String(r.severity) }
        ],
        [
          { label: 'User Name:', value: r.userName },
          { label: 'Computer:', value: r.computer },
          { label: 'User Comment:', value: r.userComment },
          { label: 'Current Value:', value: r.currentValue },
          { label: 'Limit Value Exceeded:', value: r.limitValueExceeded },
          { label: 'Tag 1 Value:', value: r.tag1 },
          { label: 'Area:', value: r.area },
          { label: 'Server Name:', value: r.serverName },
          { label: 'Group:', value: r.group }
        ]
      ];
    }
    return [
      [
        { label: 'Priority:', value: r.priority },
        { label: 'Alarm State:', value: r.stateText },
        { label: 'Event Time:', value: this.time(r.eventTime) },
        { label: 'In Alarm Time:', value: this.time(r.inAlarmTime) },
        { label: 'Acknowledge Time:', value: this.time(r.acknowledgeTime) },
        { label: 'Out of Alarm Time:', value: this.time(r.outOfAlarmTime) },
        { label: 'Condition Name:', value: r.conditionName },
        { label: 'Event Category:', value: r.eventCategory },
        { label: 'Alarm Name:', value: r.alarmName },
        { label: 'Message:', value: r.message }
      ],
      [
        { label: 'Severity:', value: String(r.severity) },
        { label: 'Current Value:', value: r.currentValue },
        { label: 'Limit Value Exceeded:', value: r.limitValueExceeded },
        { label: 'Tag 1 Value:', value: r.tag1 },
        { label: 'Tag 2 Value:', value: r.tag2 },
        { label: 'Tag 3 Value:', value: r.tag3 },
        { label: 'Tag 4 Value:', value: r.tag4 },
        { label: 'Alarm Count:', value: String(r.alarmCount) },
        { label: 'Area:', value: r.area },
        { label: 'Server Name:', value: r.serverName }
      ]
    ];
  }
}
