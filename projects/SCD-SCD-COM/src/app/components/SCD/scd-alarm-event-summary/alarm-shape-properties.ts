/**
 * The properties of an Alarm and Event Summary, Banner or Log Viewer shape, built from its own rows of the SCD tables
 * (the entries of shapeTablesMap, filled with the default values), in the form the component takes them.
 */
export type AlarmShapeKind = 'summary' | 'banner' | 'logviewer';

/** The rows of the tables that the setup of a kind lacks (the Summary has no entry for its toolbar and status bar). */
export interface AlarmExtraRows {
  toolbar?: any[];
  statusBarPanel?: any[];
}

const OTHER_BARS = ['Toolbar', 'Status Bar Panel', 'Status Bar Button'];

export function buildAlarmProperties(kind: AlarmShapeKind, rows: any[], sample: any, extra: AlarmExtraRows = {}): any {
  const clean = (row: any): any => {
    const { _TABLE, _QUERY, REC_NUM, ...fields } = row;
    return fields;
  };
  const many = (table: string): any[] => (rows ?? []).filter(r => r?._TABLE === table).map(clean);
  // One record: the values of the table, over those of the sample for the fields the table does not have.
  const single = (table: string, fallback: any): any => {
    const row = many(table)[0];
    return row ? { ...(fallback ?? {}), ...row } : fallback;
  };
  const section = (list: any[] | undefined, fallback: any): any => (list?.length ? { data: list } : fallback);

  const columns = many('SCD_ALARM_COLUMNS');
  const bar = (type: string): any[] => columns.filter(c => c.ALARM_TYPE === type);
  const main = columns.filter(c => !OTHER_BARS.includes(c.ALARM_TYPE));
  const states = section(many('SCD_ALARM_STATES'), sample.states);
  const sort = single('SCD_ALARM_SORT', sample.sort);
  const subscriptions = many('SCD_ALARM_EVENT_SUBSCRIPTIONS');
  const subscribed = subscriptions.length ? { EventSubscriptions: { data: subscriptions } } : {};

  if (kind === 'banner') {
    return {
      General: single('SCD_ALARM_GENERAL_BANNER', sample.General),
      Columns: section(main, sample.Columns),
      statusBarPanel: section(bar('Status Bar Panel'), sample.statusBarPanel),
      statusBarButton: section(bar('Status Bar Button'), sample.statusBarButton),
      states, sort, ...subscribed
    };
  }
  if (kind === 'logviewer') {
    return {
      General: single('SCD_ALARM_GENERAL_LOG_VIEWER', sample.General),
      Columns: section(main, sample.Columns),
      toolbar: section(bar('Toolbar'), sample.toolbar),
      states, sort
    };
  }
  return {
    appearance: single('SCD_ALARM_APPEARANCE', sample.appearance),
    columns: section(main, sample.columns),
    toolBar: section(extra.toolbar, sample.toolBar),
    StatusBar: section(extra.statusBarPanel, sample.StatusBar),
    states, sort,
    behavior: single('SCD_ALARM_BEHAVIOR', sample.behavior),
    ...subscribed
  };
}
