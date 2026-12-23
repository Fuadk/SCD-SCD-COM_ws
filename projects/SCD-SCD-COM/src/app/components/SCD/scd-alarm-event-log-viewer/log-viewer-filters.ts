/**
 * The display filters of the Alarm and Event Log Viewer, as Fuad sent them (the two queries
 * GET_SCD_ALARM_DISPLAY_FILTERS_CONDITIONS_QUERY and GET_SCD_ALARM_DISPLAY_FILTERS_QUERY).
 */
export const logViewerDisplayFilters: any[] = [
  {
    query: 'GET_SCD_ALARM_DISPLAY_FILTERS_CONDITIONS_QUERY',
    _Resolving: 7,
    _DB_AdApTor: 'sqlite3',
    rowCount: 1,
    data: [
      {
        SHAPE_ID: 1854,
        FILTER_ID: 21,
        CONDITION_ID: 2,
        CONDITION_ORDER: '19',
        EVENT_FIELD: 'ALARM_CLASS',
        CONDITION: '',
        BRACKET_OPEN: '',
        WHERE_FIELD: '==',
        VALUE: '10',
        BRACKET_CLOSE: ''
      }
    ]
  },
  {
    query: 'GET_SCD_ALARM_DISPLAY_FILTERS_QUERY',
    _Resolving: 8,
    _DB_AdApTor: 'sqlite3',
    rowCount: 1,
    data: [
      {
        SHAPE_ID: 1854,
        FILTER_ID: 21,
        FILTER_NAME: 'Filter1',
        WHERE_CLAUSE: 'Alarm Class == 10'
      }
    ]
  }
];
