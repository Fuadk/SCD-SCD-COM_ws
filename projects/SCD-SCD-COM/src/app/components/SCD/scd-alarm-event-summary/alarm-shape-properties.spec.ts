import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { GridModule } from '@progress/kendo-angular-grid';
import { KendoDiagramComponent } from '../kendo-diagram/kendo-diagram.component';
import { ScdAlarmEventSummaryComponent } from './scd-alarm-event-summary.component';
import { ScdAlarmEventScdScdAlarmEventFormFormComponent } from '../scd-scd-alarm-event-form/scd-scd-alarm-event-form.component';
import { ScdAlarmEventScdScdAlarmEventGridGridComponent } from '../scd-scd-alarm-event-grid/scd-scd-alarm-event-grid.component';
import { buildAlarmProperties } from './alarm-shape-properties';

describe('Alarm shapes: properties from the SCD tables', () => {
  /** The editor's own table code, without drawing the editor. */
  let editor: any;
  beforeAll(() => { editor = new KendoDiagramComponent({} as any); });

  const add = (kind: 'summary' | 'banner' | 'logviewer', id: string): { rows: any[]; props: any } => {
    editor.insertSCDShapeTables(id, kind);
    const options: any = {};
    editor.populateOtherShapeAttributes(options, kind, id);
    return { rows: editor.ShapesInfoArr[id], props: options.alarmProperties };
  };
  const tables = (rows: any[]): Record<string, number> =>
    rows.reduce((n: any, r: any) => ({ ...n, [r._TABLE]: (n[r._TABLE] ?? 0) + 1 }), {});
  const fields = (section: any): string[] => section.data.map((c: any) => c.SHOW_COLUMN_FIELD);

  it('Banner: entries for its tables, filled with the default values', () => {
    const { rows, props } = add('banner', 'banner_901');
    expect(tables(rows)).toEqual(jasmine.objectContaining({ SCD_ALARM_GENERAL_BANNER: 1, SCD_ALARM_COLUMNS: 33, SCD_ALARM_STATES: 13 }));
    expect(props.General.NUMBER_OF_ROWS).toBe('3');
    expect(props.General.SHAPE_ID).toBe('banner_901');
    expect(props.Columns.data.length).toBe(15);
    expect(props.statusBarPanel.data.length).toBe(9);
    expect(props.statusBarButton.data.length).toBe(9);
    expect(fields(props.statusBarButton)).toContain('Run Alarm Command');
    expect(props.states.data.length).toBe(13);
  });

  it('Summary: appearance, columns, states and behavior from its tables; toolbar and status bar from the defaults', () => {
    const { rows, props } = add('summary', 'summary_901');
    expect(tables(rows)).toEqual(jasmine.objectContaining({ SCD_ALARM_APPEARANCE: 1, SCD_ALARM_COLUMNS: 15, SCD_ALARM_BEHAVIOR: 1 }));
    expect(props.appearance.DETAILS_PANE_DISPLAYED).toBe('Y');
    expect(props.columns.data.length).toBe(15);
    expect(props.behavior.ROW_DOUBLE_CLICK_ACTION).toBe('No Action');
    expect(props.states.data.length).toBe(13);
    expect(props.toolBar.data.length).toBe(7);
    expect(props.StatusBar.data.length).toBe(9);
  });

  it('Log Viewer: its columns and its toolbar are told apart', () => {
    const { props } = add('logviewer', 'logviewer_901');
    expect(props.General.DISPLAY_REPORT_ON_STARTUP).toBe('Y');
    expect(fields(props.toolbar)).toEqual(['Filter List', 'Edit Filter', 'Refresh', 'Stop', 'Find', 'Details Pane', 'Print']);
    expect(props.states.data.length).toBe(14);
  });

  it('a field that a record leaves out does not move the values of the next records', () => {
    const { props } = add('logviewer', 'logviewer_902');
    const column = (name: string): any => props.Columns.data.find((c: any) => c.SHOW_COLUMN_FIELD === name);
    expect(column('Event Source').ROW_ORDER).toBe('8');
    expect(column('User Comment').ROW_ORDER).toBe('13');
  });

  it('each shape has its own rows', () => {
    const a = add('banner', 'banner_902').props;
    const b = add('banner', 'banner_903').props;
    expect(a.General.SHAPE_ID).toBe('banner_902');
    expect(b.General.SHAPE_ID).toBe('banner_903');
    a.General.NUMBER_OF_ROWS = '9';
    expect(b.General.NUMBER_OF_ROWS).toBe('3');
  });

  it('a shape saved without properties gets the default ones, and leaves no rows behind', () => {
    const before = editor.ShapesInfo.length;
    const props = editor.alarmPropertiesOf({ libraryKind: 'summary' });
    expect(props.columns.data.length).toBe(15);
    expect(editor.alarmPropertiesOf({ libraryKind: 'summary' })).toBe(props);
    expect(editor.ShapesInfo.length).toBe(before);
  });

  it('keeps the sample for a section that has no rows', () => {
    const sample = { General: { COMMAND: '' }, Columns: { data: [1] }, states: 's', sort: { SORT_BY_FIELD: 'Event Time' } };
    const props = buildAlarmProperties('banner', [], sample);
    expect(props.General).toBe(sample.General);
    expect(props.Columns).toBe(sample.Columns);
    expect(props.sort).toBe(sample.sort);
  });

  describe('sent to the component', () => {
    let fixture: ComponentFixture<ScdAlarmEventSummaryComponent>;
    const pause = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 60));

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        declarations: [ScdAlarmEventSummaryComponent, ScdAlarmEventScdScdAlarmEventGridGridComponent, ScdAlarmEventScdScdAlarmEventFormFormComponent],
        imports: [GridModule, FormsModule, NoopAnimationsModule]
      }).compileComponents();
    });
    afterEach(() => fixture?.destroy());

    const show = async (mode: 'summary' | 'banner' | 'log', properties: any): Promise<ScdAlarmEventSummaryComponent> => {
      fixture = TestBed.createComponent(ScdAlarmEventSummaryComponent);
      fixture.componentInstance.mode = mode;
      fixture.componentInstance.properties = properties;
      fixture.componentInstance.running = true;
      fixture.componentInstance.connected = true;
      fixture.componentInstance.alarms = [{ id: 'a', display_name: 'MyLevel', browse_name: 'MyLevel', message: 'Level exceeded', severity: 'high',
        severity_value: 500, active: true, acknowledged: false, retain: true, timestamp: '2026-12-23T10:00:00Z' }];
      for (let i = 0; i < 3; i++) { fixture.detectChanges(); await pause(); }
      return fixture.componentInstance;
    };

    it('Summary draws the columns, toolbar and row of its own properties', async () => {
      const view = await show('summary', add('summary', 'summary_910').props);
      expect(view.grid.columns.map((c: any) => c.field)).toContain('Alarm Name');
      expect(view.grid.toolbarItems.length).toBe(7);
      expect(view.grid.statusItems.length).toBeGreaterThan(0);
      expect(fixture.nativeElement.textContent).toContain('MyLevel');
    });

    it('Banner draws its columns and status bar buttons', async () => {
      const view = await show('banner', add('banner', 'banner_910').props);
      expect(view.grid.columns.map((c: any) => c.field)).toEqual(['Priority', 'Alarm State', 'Alarm Name', 'Condition Name', 'Message']);
      expect(fixture.nativeElement.querySelectorAll('[data-banner-button]').length).toBe(4);
      expect(fixture.nativeElement.textContent).toContain('MyLevel');
    });

    it('Log Viewer draws its columns and toolbar', async () => {
      const view = await show('log', add('logviewer', 'logviewer_910').props);
      expect(view.grid.columns.map((c: any) => c.field)).toContain('Event Source');
      expect(view.grid.toolbarItems.length).toBe(7);
    });
  });
});
