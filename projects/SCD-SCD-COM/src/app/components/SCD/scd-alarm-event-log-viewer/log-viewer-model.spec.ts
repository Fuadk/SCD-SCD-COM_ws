import { LOG_FIELDS, SUMMARY_FIELDS, logRowOf, logViewerToGridProps, parseDisplayFilters, rowMatchesFilter, summaryRowOf } from '../scd-alarm-event-summary/summary-model';
import { logViewerProperties } from '../scd-alarm-event-log-viewer/log-viewer-properties';
import { logViewerDisplayFilters } from '../scd-alarm-event-log-viewer/log-viewer-filters';

/** Unit tests: the setup of the Log Viewer (logViewerProperties) and the model that turns the log records into grid rows. */
const record = (over: any = {}): any => ({
  id: 7, event_time: '2026-12-21T10:00:00.000Z', kind: 'inAlarmUnack', severity: 700, alarm_id: 'abc=', server_name: 'Prosys', area: '/Area1',
  grp: 'G1', event_source: 'Line1.MyLevel', condition_name: 'Level exceeded', message: 'Level is high', user_name: '', computer: 'PC1',
  user_comment: '', current_value: '92', limit_value: '90', tag1: 'T1', ...over
});

describe('Alarm and Event Log Viewer: logViewerProperties (the setup Fuad sent)', () => {
  it('has the General, Columns, toolbar and states tabs', () => {
    expect(Object.keys(logViewerProperties)).toEqual(['General', 'Columns', 'toolbar', 'states']);
  });

  it('has the 25 settings of the General tab', () => {
    expect(Object.keys(logViewerProperties.General).length).toBe(25);
    expect(logViewerProperties.General.SHAPE_ID).toBe(1815);
    expect(logViewerProperties.General.HEIGHT_PERCENT).toBe('33');
    expect(logViewerProperties.General.ICON_STYLE).toBe('Classic');
  });

  it('has 16 columns, 7 toolbar buttons and 14 states', () => {
    expect(logViewerProperties.Columns.data.length).toBe(16);
    expect(logViewerProperties.Columns.total).toBe(16);
    expect(logViewerProperties.toolbar.data.length).toBe(7);
    expect(logViewerProperties.states.data.length).toBe(14);
  });

  it('the toolbar is Filter List, Edit Filter, Refresh, Stop, Find, Details Pane, Print', () => {
    expect(logViewerProperties.toolbar.data.map((t: any) => t.SHOW_COLUMN_FIELD)).toEqual(
      ['Filter List', 'Edit Filter', 'Refresh', 'Stop', 'Find', 'Details Pane', 'Print']);
  });

  it('every column of the setup can be shown (LOG_FIELDS knows it)', () => {
    for (const c of logViewerProperties.Columns.data) {
      expect(LOG_FIELDS[c.SHOW_COLUMN_FIELD]).withContext(c.SHOW_COLUMN_FIELD).toBeDefined();
    }
  });

  it('the columns the picture shows are the ones set to Y', () => {
    const shown = logViewerProperties.Columns.data.filter((c: any) => c.SHOW_COLUMN_BUTTON_PANEL === 'Y').map((c: any) => c.SHOW_COLUMN_FIELD);
    expect(shown).toEqual(['Priority', 'Security', 'Alarm State', 'Event Time', 'Event Source', 'Condition Name', 'Message']);
  });
});

describe('Alarm and Event Log Viewer: logRowOf (a log record as a row of the grid)', () => {
  it('keeps the fields of the record', () => {
    const r = logRowOf(record());
    expect(r.ALARM_ID).toBe('7');
    expect(r.alarmName).toBe('Line1.MyLevel');
    expect(r.alarmShortName).toBe('MyLevel');
    expect(r.conditionName).toBe('Level exceeded');
    expect(r.message).toBe('Level is high');
    expect(r.severity).toBe(700);
    expect(r.eventTime).toBe('2026-12-21T10:00:00.000Z');
    expect(r.area).toBe('/Area1');
    expect(r.group).toBe('G1');
    expect(r.serverName).toBe('Prosys');
    expect(r.computer).toBe('PC1');
    expect(r.currentValue).toBe('92');
    expect(r.limitValueExceeded).toBe('90');
    expect(r.tag1).toBe('T1');
  });

  it('the user name and the comment come from an acknowledge', () => {
    const r = logRowOf(record({ user_name: 'Operator42', user_comment: 'Quality found to be good' }));
    expect(r.userName).toBe('Operator42');
    expect(r.userComment).toBe('Quality found to be good');
  });

  it('maps the kinds to the states', () => {
    const state = (kind: string): string => logRowOf(record({ kind })).stateKind;
    expect(state('inAlarmUnack')).toBe('inAlarmUnack');
    expect(state('inAlarmAck')).toBe('inAlarmAck');
    expect(state('normalUnack')).toBe('normalUnack');
    expect(state('normalAck')).toBe('normalAck');
    expect(state('activeEvent')).toBe('event');
    expect(state('normalEvent')).toBe('normalEvent');
    expect(logRowOf(record({ kind: 'inAlarmUnack' })).stateText).toBe('In Alarm, Unacked');
    expect(logRowOf(record({ kind: 'activeEvent' })).stateText).toBe('Active Event');
  });

  it('priority comes from the severity (Urgent 751+, High 501-750, Medium 251-500, Low 1-250); an event has priority Event', () => {
    const p = (severity: number, kind = 'inAlarmUnack'): string => logRowOf(record({ severity, kind })).priority;
    expect(p(900)).toBe('Urgent');
    expect(p(751)).toBe('Urgent');
    expect(p(750)).toBe('High');
    expect(p(501)).toBe('High');
    expect(p(500)).toBe('Medium');
    expect(p(251)).toBe('Medium');
    expect(p(250)).toBe('Low');
    expect(p(900, 'activeEvent')).toBe('Event');
    expect(p(0, 'normalEvent')).toBe('Event');
  });

  it('copes with a record with missing fields', () => {
    const r = logRowOf({});
    expect(r.alarmName).toBe('');
    expect(r.severity).toBe(0);
    expect(r.stateKind).toBe('normalUnack');
    expect(logRowOf(null).ALARM_ID).toBe('');
  });

  it('the Alarm and Event Summary is not changed: its rows have empty user fields and its fields do not include the log ones', () => {
    const s = summaryRowOf({ id: 'x', severity_value: 700, active: true, acknowledged: false });
    expect(s.userName).toBe('');
    expect(s.computer).toBe('');
    expect(s.userComment).toBe('');
    expect(SUMMARY_FIELDS['User Name']).toBeUndefined();
    expect(SUMMARY_FIELDS['Event Source']).toBeUndefined();
  });
});

describe('Alarm and Event Log Viewer: logViewerToGridProps (the General tab)', () => {
  const props = logViewerToGridProps(logViewerProperties);
  const g = logViewerProperties.General;

  it('the flags of the Show group', () => {
    expect(props.appearance.TOOLBAR_DISPLAYED).toBe(g.TOOLBAR);
    expect(props.appearance.STATUS_BAR_DISPLAYED).toBe(g.STATUS_BAR);
    expect(props.appearance.DETAILS_PANE_DISPLAYED).toBe(g.DETAIL_PANS);
    expect(props.appearance.HORIZONTAL_GRID_LINES_DISPLAYED).toBe('N');
    expect(props.appearance.VERTICAL_GRID_LINES_DISPLAYED).toBe('N');
  });

  it('the colours of the toolbar, column headings, rows, grid and details pane', () => {
    expect(props.appearance.TEXT_COLOR_TOOLBAR).toBe(g.TEXT_COLOR);
    expect(props.appearance.BKG_COLOR_TOOLBAR).toBe(g.BACKGROUND_COLOR);
    expect(props.appearance.TEXT_COLOR_CH).toBe(g.TEXT_COLOR_CH);
    expect(props.appearance.BKG_COLOR_CH).toBe(g.BACKGROUND_COLOR_CH);
    expect(props.appearance.SELECTION_FOREGROUND_COLOR).toBe('#FFFFFF');
    expect(props.appearance.SELECTION_BACKGROUND_COLOR).toBe('#57B9FF');
    expect(props.appearance.LINE_COLOR).toBe('#808080');
    expect(props.appearance.BKG_COLOR_GRID).toBe(g.BACKGROUND_COLOR_GRID);
    expect(props.appearance.TEXT_COLOR_DP).toBe(g.TEXT_COLOR_DP);
    expect(props.appearance.BKG_COLOR_DP).toBe(g.BACKGROUND_COLOR_DP);
  });

  it('the height of the details pane and whether it can be adjusted', () => {
    expect(props.appearance.HEIGHT_PERCENT).toBe('33');
    expect(props.behavior.ALLOW_DETAIL_PANE_HEIGHT_ADJUSTED).toBe('Y');
  });

  it('the vertical grid lines setting is read from the key of the file (VERTICA_GRIDLINES)', () => {
    const p = logViewerToGridProps({ General: { VERTICA_GRIDLINES: 'Y', HORIZONTAL_GRID_LINES: 'Y' } });
    expect(p.appearance.VERTICAL_GRID_LINES_DISPLAYED).toBe('Y');
    expect(p.appearance.HORIZONTAL_GRID_LINES_DISPLAYED).toBe('Y');
  });

  it('the columns, toolbar and states of the setup are passed on', () => {
    expect(props.columns).toBe(logViewerProperties.Columns);
    expect(props.toolBar).toBe(logViewerProperties.toolbar);
    expect(props.states).toBe(logViewerProperties.states);
  });

  it('an empty setup does not break', () => {
    const p = logViewerToGridProps(null);
    expect(p.columns.data).toEqual([]);
    expect(p.toolBar.data).toEqual([]);
  });
});

describe('Alarm and Event Log Viewer: display filters (Display Filters.json)', () => {
  const cond = (over: any): any => ({ SHAPE_ID: 1, FILTER_ID: 5, CONDITION_ID: 1, CONDITION_ORDER: '1', EVENT_FIELD: 'ALARM_CLASS', CONDITION: '', BRACKET_OPEN: '', WHERE_FIELD: '==', VALUE: '10', BRACKET_CLOSE: '', ...over });
  const filtersOf = (conditions: any[], name = 'F'): any[] => [
    { query: 'GET_SCD_ALARM_DISPLAY_FILTERS_CONDITIONS_QUERY', data: conditions },
    { query: 'GET_SCD_ALARM_DISPLAY_FILTERS_QUERY', data: [{ SHAPE_ID: 1, FILTER_ID: 5, FILTER_NAME: name, WHERE_CLAUSE: 'x' }] }
  ];
  const first = (conditions: any[]) => parseDisplayFilters(filtersOf(conditions))[0];
  const row = (over: any = {}) => logRowOf(record(over));

  it('reads the filter Fuad sent: Filter1, Alarm Class == 10', () => {
    const [f] = parseDisplayFilters(logViewerDisplayFilters);
    expect(f.id).toBe('21');
    expect(f.name).toBe('Filter1');
    expect(f.whereClause).toBe('Alarm Class == 10');
    expect(f.conditions.length).toBe(1);
    expect(f.conditions[0]).toEqual(jasmine.objectContaining({ field: 'ALARM_CLASS', operator: '==', value: '10', join: 'AND', open: 0, close: 0 }));
  });

  it('Filter1 lets through the records of alarm class 10 only', () => {
    const [f] = parseDisplayFilters(logViewerDisplayFilters);
    expect(rowMatchesFilter(row({ alarm_class: '10' }), f)).toBeTrue();
    expect(rowMatchesFilter(row({ alarm_class: '11' }), f)).toBeFalse();
    expect(rowMatchesFilter(row(), f)).toBeFalse();   // the backend sends no alarm class
  });

  it('gives no filters for nothing or for rubbish', () => {
    expect(parseDisplayFilters(null)).toEqual([]);
    expect(parseDisplayFilters([{ query: 'X', data: 3 }])).toEqual([]);
  });

  it('a filter without conditions or no filter lets everything pass', () => {
    expect(rowMatchesFilter(row(), null)).toBeTrue();
    expect(rowMatchesFilter(row(), parseDisplayFilters(filtersOf([]))[0])).toBeTrue();
  });

  it('compares numbers as numbers and text without case', () => {
    expect(rowMatchesFilter(row({ severity: 700 }), first([cond({ EVENT_FIELD: 'SECURITY', WHERE_FIELD: '>', VALUE: '99' })]))).toBeTrue();
    expect(rowMatchesFilter(row({ severity: 70 }), first([cond({ EVENT_FIELD: 'SECURITY', WHERE_FIELD: '>', VALUE: '100' })]))).toBeFalse();   // 70 > 100 as text would be true
    expect(rowMatchesFilter(row({ server_name: 'Prosys' }), first([cond({ EVENT_FIELD: 'SERVER_NAME', VALUE: 'prosys' })]))).toBeTrue();
    expect(rowMatchesFilter(row({ server_name: 'Prosys' }), first([cond({ EVENT_FIELD: 'SERVER_NAME', WHERE_FIELD: '!=', VALUE: 'prosys' })]))).toBeFalse();
  });

  it('supports <, <=, >=, <> and LIKE', () => {
    const r = row({ severity: 500, message: 'Level is high' });
    const t = (field: string, op: string, value: string) => rowMatchesFilter(r, first([cond({ EVENT_FIELD: field, WHERE_FIELD: op, VALUE: value })]));
    expect(t('SECURITY', '<', '600')).toBeTrue();
    expect(t('SECURITY', '<=', '500')).toBeTrue();
    expect(t('SECURITY', '>=', '501')).toBeFalse();
    expect(t('SECURITY', '<>', '1')).toBeTrue();
    expect(t('MESSAGE', 'LIKE', 'level%')).toBeTrue();
    expect(t('MESSAGE', 'NOT LIKE', '%high')).toBeFalse();
    expect(t('MESSAGE', 'LIKE', 'x%')).toBeFalse();
  });

  it('joins conditions with AND and OR, AND before OR', () => {
    const r = row({ alarm_class: '10', server_name: 'Prosys', severity: 100 });
    const and = first([cond({ CONDITION_ORDER: '1' }), cond({ CONDITION_ORDER: '2', CONDITION: 'AND', EVENT_FIELD: 'SERVER_NAME', VALUE: 'Other' })]);
    const or = first([cond({ CONDITION_ORDER: '1' }), cond({ CONDITION_ORDER: '2', CONDITION: 'OR', EVENT_FIELD: 'SERVER_NAME', VALUE: 'Other' })]);
    expect(rowMatchesFilter(r, and)).toBeFalse();
    expect(rowMatchesFilter(r, or)).toBeTrue();
    // class 99 or (server Prosys and severity 100) -> true; (class 99 or server Prosys) and severity 999 -> false
    const plain = first([cond({ CONDITION_ORDER: '1', VALUE: '99' }), cond({ CONDITION_ORDER: '2', CONDITION: 'OR', EVENT_FIELD: 'SERVER_NAME', VALUE: 'Prosys' }), cond({ CONDITION_ORDER: '3', CONDITION: 'AND', EVENT_FIELD: 'SECURITY', VALUE: '100' })]);
    const bracket = first([cond({ CONDITION_ORDER: '1', BRACKET_OPEN: '(', VALUE: '99' }), cond({ CONDITION_ORDER: '2', CONDITION: 'OR', EVENT_FIELD: 'SERVER_NAME', VALUE: 'Prosys', BRACKET_CLOSE: ')' }), cond({ CONDITION_ORDER: '3', CONDITION: 'AND', EVENT_FIELD: 'SECURITY', VALUE: '999' })]);
    expect(rowMatchesFilter(r, plain)).toBeTrue();
    expect(rowMatchesFilter(r, bracket)).toBeFalse();
  });

  it('puts the conditions in their CONDITION_ORDER', () => {
    const f = first([cond({ CONDITION_ORDER: '20', VALUE: '2' }), cond({ CONDITION_ORDER: '3', VALUE: '1' })]);
    expect(f.conditions.map(c => c.value)).toEqual(['1', '2']);
  });

  it('a field it does not know never matches', () => {
    expect(rowMatchesFilter(row(), first([cond({ EVENT_FIELD: 'NO_SUCH_FIELD', VALUE: '1' })]))).toBeFalse();
  });

  it('the log row keeps the alarm class of the record', () => {
    expect(row({ alarm_class: '10' }).alarmClass).toBe('10');
  });
});
