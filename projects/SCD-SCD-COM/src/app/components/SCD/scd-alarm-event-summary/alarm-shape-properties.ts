/**
 * The properties of an Alarm and Event Summary, Banner or Log Viewer shape, built from its own rows of the SCD tables
 * (the entries of shapeTablesMap, filled with the default values), in the form the component takes them.
 */
export type AlarmShapeKind = 'summary' | 'banner' | 'logviewer';

const OTHER_BARS = ['Toolbar', 'Status Bar Panel', 'Status Bar Button'];

export function buildAlarmProperties(kind: AlarmShapeKind, rows: any[]): any {
  console.log("buildAlarmProperties:rows:",rows)
  const clean = (row: any): any => {
    const { _TABLE, _QUERY, REC_NUM, ...fields } = row;
    return fields;
  };
  const many = (table: string): any[] => (rows ?? []).filter(r => r?._TABLE === table).map(clean);
  const single = (table: string): any => many(table)[0] ?? {};
  const section = (list: any[]): any => ({ data: list });

  const columns = many('SCD_ALARM_COLUMNS');
  const bar = (type: string): any[] => columns.filter(c => c.ALARM_TYPE === type);
  const main = columns.filter(c => !OTHER_BARS.includes(c.ALARM_TYPE));
  const states = section(many('SCD_ALARM_STATES'));
  const sort = single('SCD_ALARM_SORT');
  const subscriptions = many('SCD_ALARM_EVENT_SUBSCRIPTIONS');
  const subscribed = subscriptions.length ? { EventSubscriptions: section(subscriptions) } : {};

  if (kind === 'banner') {
    return {
      General: single('SCD_ALARM_GENERAL_BANNER'),
      Columns: section(main),
      statusBarPanel: section(bar('Status Bar Panel')),
      statusBarButton: section(bar('Status Bar Button')),
      states, sort, ...subscribed
    };
  }
  if (kind === 'logviewer') {
    return {
      General: single('SCD_ALARM_GENERAL_LOG_VIEWER'),
      Columns: section(main),
      toolbar: section(bar('Toolbar')),
      states, sort
    };
  }
  return {
    appearance: single('SCD_ALARM_APPEARANCE'),
    columns: section(main),
    toolBar: section(bar('Toolbar')),
    StatusBar: section(bar('Status Bar Panel')),
    states, sort,
    behavior: single('SCD_ALARM_BEHAVIOR'),
    ...subscribed
  };
}
