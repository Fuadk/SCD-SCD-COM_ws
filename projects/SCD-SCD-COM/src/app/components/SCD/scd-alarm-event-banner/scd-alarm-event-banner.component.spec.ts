import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { GridModule } from '@progress/kendo-angular-grid';
import { ScdAlarmEventBannerComponent } from './scd-alarm-event-banner.component';
import { BannerAction, ScdAlarmEventScdScdAlarmEventGridGridComponent, bannerProperties, summaryProperties } from '../scd-scd-alarm-event-grid/scd-scd-alarm-event-grid.component';

/** Integration tests: the banner component with the real grid and the setup Fuad sent. */
const alarm = (id: string, severity: number, active: boolean, acknowledged: boolean, name: string, message: string, time: string): any => ({
  id, server_id: 1, server_name: 'Prosys', tag_name: 'Prosys:' + name, browse_name: name, display_name: name, node_id: 'x', message,
  severity: 'high', severity_value: severity, condition_name: '', acknowledged, active, retain: true, timestamp: time
});

const clone = (): any => JSON.parse(JSON.stringify(bannerProperties));

describe('Alarm and Event Banner (the grid in banner mode, with its status bar)', () => {
  let fixture: ComponentFixture<ScdAlarmEventBannerComponent>;
  let banner: ScdAlarmEventBannerComponent;
  let el: HTMLElement;
  const actions: BannerAction[] = [];

  const sample = (): any[] => [
    alarm('a', 751, true, false, 'PKG_9012', 'LOLO', '2026-12-19T14:50:00Z'),
    alarm('b', 501, true, false, 'PKG_9012', 'LO', '2026-12-19T14:51:00Z'),
    alarm('c', 501, true, false, 'LSH_2001', 'TRIP', '2026-12-19T14:52:00Z'),
    alarm('d', 300, true, true, 'AIT_2002', 'DO', '2026-12-19T14:53:00Z')
  ];

  /** The blink timer of the grid never ends, so whenStable cannot be used: wait a moment instead. */
  const pause = (ms = 40): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await pause();
    fixture.detectChanges();
    await pause();
    fixture.detectChanges();
  }

  async function start(alarms: any[] = sample(), properties: any = bannerProperties, running = true, connected = true): Promise<void> {
    fixture?.destroy();
    fixture = TestBed.createComponent(ScdAlarmEventBannerComponent);
    banner = fixture.componentInstance;
    el = fixture.nativeElement;
    actions.length = 0;
    banner.alarms = alarms;
    banner.properties = properties;
    banner.running = running;
    banner.connected = connected;
    banner.actionOutput.subscribe((a: BannerAction) => actions.push(a));
    await settle();
  }

  /** New alarms reach the grid the way they do in the diagram: the input changes. */
  async function giveAlarms(list: any[]): Promise<void> {
    banner.alarms = list;
    fixture.detectChanges();
    await settle();
  }

  const grid = (): ScdAlarmEventScdScdAlarmEventGridGridComponent => banner.grid;
  const rows = (): HTMLElement[] => Array.from(el.querySelectorAll('tbody tr:not(.k-grid-norecords)'));
  const cells = (row: HTMLElement): string[] => Array.from(row.querySelectorAll('td')).map(td => (td.textContent ?? '').trim());
  const buttons = (): string[] => Array.from(el.querySelectorAll('[data-banner-button]')).map(b => (b as HTMLElement).dataset['bannerButton'] as string);
  const panels = (): string[] => Array.from(el.querySelectorAll('[data-banner-panel]')).map(b => (b as HTMLElement).dataset['bannerPanel'] as string);
  const count = (key: string): string => (el.querySelector(`[data-banner-count="${key}"]`)?.textContent ?? '').trim();
  const button = (field: string): HTMLButtonElement => el.querySelector(`[data-banner-button="${field}"]`) as HTMLButtonElement;
  const clickRow = async (index: number): Promise<void> => {
    (rows()[index].querySelector('td') as HTMLElement).click();
    await settle();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ScdAlarmEventBannerComponent, ScdAlarmEventScdScdAlarmEventGridGridComponent],
      imports: [GridModule, FormsModule, NoopAnimationsModule]
    }).compileComponents();
  });

  afterEach(() => {
    fixture?.destroy();
  });

  describe('"showing the grid only" and "use the same grid scd-scd-alarm-event-grid"', () => {
    it('is made of the same grid component, in banner mode', async () => {
      await start();
      expect(el.querySelector('app-scd-scd-alarm-event-grid')).not.toBeNull();
      expect(grid().isBanner).toBeTrue();
    });

    it('has no toolbar, no find row, no column headings and no details pane', async () => {
      await start();
      expect(el.querySelector('[data-summary-toolbar]')).toBeNull();
      expect(el.querySelector('[data-summary-find]')).toBeNull();
      expect(el.querySelector('app-scd-scd-alarm-event-form')).toBeNull();
      const head = el.querySelector('.k-grid-header') as HTMLElement | null;
      expect(!head || getComputedStyle(head).display === 'none').toBeTrue();
    });

    it('the summary mode of the same grid still has its toolbar and headings', async () => {
      const summary = TestBed.createComponent(ScdAlarmEventScdScdAlarmEventGridGridComponent);
      summary.componentInstance.alarms = sample();
      summary.componentInstance.running = true;
      summary.componentInstance.properties = summaryProperties;
      summary.detectChanges();
      await pause();
      summary.detectChanges();
      expect(summary.componentInstance.isBanner).toBeFalse();
      expect(summary.nativeElement.querySelector('[data-summary-toolbar]')).not.toBeNull();
      expect(summary.nativeElement.querySelectorAll('th').length).toBeGreaterThan(0);
      summary.destroy();
    });
  });

  describe('Columns tab', () => {
    it('shows the columns set to Y, in their order, with their width', async () => {
      await start();
      const cols = grid().columns;
      expect(cols.map((c: any) => c.field)).toEqual(['Priority', 'Alarm State', 'Alarm Name', 'Condition Name', 'Message']);
      expect(cols.map((c: any) => c.width)).toEqual([25, 25, 180, 80, 340]);
    });

    it('aligns Alarm Name to the right and the others to the left', async () => {
      await start();
      expect(grid().columns.map((c: any) => c.align)).toEqual(['left', 'left', 'right', 'left', 'left']);
    });

    it('shows a column that is set to Y and hides one that is set to N', async () => {
      const props = clone();
      props.Columns.data.find((c: any) => c.SHOW_COLUMN_FIELD === 'Security').SHOW_COLUMN_BUTTON_PANEL = 'Y';
      props.Columns.data.find((c: any) => c.SHOW_COLUMN_FIELD === 'Message').SHOW_COLUMN_BUTTON_PANEL = 'N';
      await start(sample(), props);
      const fields = grid().columns.map((c: any) => c.field);
      expect(fields).toContain('Security');
      expect(fields).not.toContain('Message');
      expect(cells(rows()[0])).toContain('751');
    });

    it('puts the columns in the ROW_ORDER of the setup', async () => {
      const props = clone();
      props.Columns.data.find((c: any) => c.SHOW_COLUMN_FIELD === 'Message').ROW_ORDER = 2;
      await start(sample(), props);
      expect(grid().columns.map((c: any) => c.field).slice(0, 3)).toEqual(['Priority', 'Message', 'Alarm State']);
    });

    it('shows the alarm name and the message of the alarm', async () => {
      await start();
      const first = cells(rows()[0]);
      expect(first).toContain('PKG_9012');
      expect(first).toContain('LOLO');
    });
  });

  describe('General tab', () => {
    it('Number of rows: the list is exactly that many rows high', async () => {
      await start();
      expect(grid().bannerRows).toBe(3);
      expect((el.querySelector('[data-banner-list]') as HTMLElement).getBoundingClientRect().height).toBe(72);
      const props = clone();
      props.General.NUMBER_OF_ROWS = '5';
      await start(sample(), props);
      expect((el.querySelector('[data-banner-list]') as HTMLElement).getBoundingClientRect().height).toBe(120);
    });

    it('has more alarms than rows: the rest are reached by scrolling', async () => {
      await start();
      expect(rows().length).toBe(4);
      const scroller = el.querySelector('.k-grid-content') as HTMLElement;
      expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
    });

    it('Background color: the list takes it', async () => {
      const props = clone();
      props.General.BACKGROUND_COLOR = '#112233';
      await start(sample(), props);
      expect((el.querySelector('.summary-grid') as HTMLElement).style.getPropertyValue('--gridbg')).toBe('#112233');
    });

    it('Selected item colours: the clicked row takes them', async () => {
      await start();
      await clickRow(1);
      const style = grid().rowStyle(grid().view[1]);
      expect(style['background']).toBe('#00008B');
      expect(style['color']).toBe('#FFFFFF');
      const props = clone();
      props.General.SELECTED_ITEM_BACKGROUND_COLOR = '#336699';
      props.General.SELECTED_ITEM_TEXT_COLOR = '#FFFF00';
      await start(sample(), props);
      await clickRow(0);
      expect(grid().rowStyle(grid().view[0])['background']).toBe('#336699');
      expect(grid().rowStyle(grid().view[0])['color']).toBe('#FFFF00');
    });

    it('Font (alarm list): the rows take it', async () => {
      const props = clone();
      props.General.FONT_AL = 'Courier New, 10 pt';
      await start(sample(), props);
      const style = (el.querySelector('.summary-grid') as HTMLElement).style;
      expect(style.getPropertyValue('--rowff')).toContain('Courier New');
      expect(style.getPropertyValue('--rowfs')).toBe('10pt');
    });

    it('Show tooltips: on gives the tooltips, off takes them away', async () => {
      await start();
      const unackTip = bannerProperties.statusBarPanel.data.find(p => p.SHOW_COLUMN_FIELD === 'In Alarm and Unacknowledged')?.TOOLTIP;
      expect(unackTip).toBeTruthy();
      expect(button('Refresh').getAttribute('title')).toBe('Refresh alarm list.');
      expect(el.querySelector('[data-banner-panel="unack"]')?.getAttribute('title')).toBe(unackTip as string);
      const props = clone();
      props.General.SHOW_TOOLTIPS = 'N';
      await start(sample(), props);
      expect(button('Refresh').hasAttribute('title')).toBeFalse();
      expect(el.querySelector('[data-banner-panel="unack"]')?.hasAttribute('title')).toBeFalse();
    });

    it('Hide bar: the status bar goes', async () => {
      await start();
      expect(el.querySelector('[data-banner-status]')).not.toBeNull();
      const props = clone();
      props.General.HIDE_BAR = 'Y';
      await start(sample(), props);
      expect(el.querySelector('[data-banner-status]')).toBeNull();
    });

    it('Button size: the icons of the status bar are 16, 24 or 32 pixels high', async () => {
      for (const [size, px] of [['Small', 16], ['Medium', 24], ['Large', 32]] as [string, number][]) {
        const props = clone();
        props.General.BUTTON_SIZE = size;
        await start(sample(), props);
        const img = el.querySelector('[data-banner-status] img') as HTMLImageElement;
        expect(img.getBoundingClientRect().height).toBe(px);
      }
    });

    it('Font (status bar): the status bar takes it', async () => {
      const props = clone();
      props.General.FONT_SB = 'Courier New';
      await start(sample(), props);
      expect((el.querySelector('[data-banner-status]') as HTMLElement).style.fontFamily).toContain('Courier New');
    });

    it('Icon style Classic: the icons of the setup are drawn', async () => {
      await start();
      const priority = el.querySelector('[data-banner-icon="priority"]') as HTMLImageElement;
      const state = el.querySelector('[data-banner-icon="state"]') as HTMLImageElement;
      expect(priority.src).toContain('data:image/svg+xml');
      expect(state.src).toContain('data:image/svg+xml');
    });

    it('Maintain selection when focus is lost: Y keeps the selection, N drops it', async () => {
      await start();
      await clickRow(0);
      (el.querySelector('[data-banner]') as HTMLElement).dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
      await settle();
      expect(grid().selectedRow).not.toBeNull();
      const props = clone();
      props.General.MAINTAIN_SELECTION_FOCUS_LOST = 'N';
      await start(sample(), props);
      await clickRow(0);
      expect(grid().selectedRow).not.toBeNull();
      (el.querySelector('[data-banner]') as HTMLElement).dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
      await settle();
      expect(grid().selectedRow).toBeNull();
    });

    it('Display errors from operator action in a dialog is in the setup for the screen to use', () => {
      expect(bannerProperties.General.DISPLAY_ERROR_OPERATOR_ACTIONS_DIALOG).toBe('Y');
    });
  });

  describe('States tab', () => {
    it('Urgent not acknowledged alarms are on a red background with white text; the others take the colour of their priority', async () => {
      await start();
      const [urgent, high] = grid().view;
      expect(grid().rowStyle(urgent)['background']).toBe('#C00000');
      expect(grid().rowStyle(urgent)['color']).toBe('#ffffff');
      expect(grid().rowStyle(high)['color']).toBe('#FF8C00');
    });

    it('acknowledged alarms are black', async () => {
      await start();
      const acked = grid().view.find((r: any) => r.stateKind === 'inAlarmAck') as any;
      expect(grid().rowStyle(acked)['color']).toBe('#000000');
    });

    it('the colours come from the setup', async () => {
      const props = clone();
      props.states.data.find((s: any) => s.PRIORITY === 'High' && s.TEXT_COLOR === '#FF8C00').TEXT_COLOR = '#123456';
      await start(sample(), props);
      expect(grid().rowStyle(grid().view[1])['color']).toBe('#123456');
    });

    it('Blink: an urgent alarm that is not acknowledged blinks', fakeAsync(() => {
      fixture = TestBed.createComponent(ScdAlarmEventBannerComponent);
      banner = fixture.componentInstance;
      banner.alarms = sample();
      banner.running = true;
      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();
      const urgent = () => banner.grid.rowStyle(banner.grid.view[0])['background'];
      const first = urgent();
      tick(600);
      const second = urgent();
      expect(first).not.toBe(second);
      fixture.destroy();
    }));

    it('Show event type: a state that is not ticked is not shown', async () => {
      const props = clone();
      props.states.data.find((s: any) => s.EVENT_TYPE === 'In Alarm Acknowledged').SHOW_EVENT_TYPE = 'N';
      await start(sample(), props);
      expect(grid().view.length).toBe(3);
      expect(grid().view.some((r: any) => r.stateKind === 'inAlarmAck')).toBeFalse();
    });

    it('Sound: a new alarm of a state with a sound plays it, and Audible Sound Disabled keeps it quiet', async () => {
      const played: string[] = [];
      const real = (window as any).Audio;
      (window as any).Audio = function (src: string) { played.push(src); return { play: () => Promise.resolve(), pause: () => undefined }; };
      try {
        const props = clone();
        props.states.data[0].SOUND = 'beep.wav';
        await start([], props);
        const x = alarm('x', 800, true, false, 'N1', 'new', '2026-12-19T15:00:00Z');
        const y = alarm('y', 800, true, false, 'N2', 'newer', '2026-12-19T15:01:00Z');
        const z = alarm('z', 800, true, false, 'N3', 'newest', '2026-12-19T15:02:00Z');
        await giveAlarms([x]);
        expect(played).toEqual(['beep.wav']);
        await giveAlarms([x, y]);
        expect(played).toEqual(['beep.wav', 'beep.wav']);
        grid().audible = false;
        await giveAlarms([x, y, z]);
        expect(played).toEqual(['beep.wav', 'beep.wav']);
      } finally {
        (window as any).Audio = real;
      }
    });
  });

  describe('Sort tab', () => {
    it('sorts by the state, then the severity, then Event Time ascending', async () => {
      const list = [
        alarm('late', 501, true, false, 'B', 'later', '2026-12-19T14:59:00Z'),
        alarm('early', 501, true, false, 'A', 'earlier', '2026-12-19T14:01:00Z'),
        alarm('strong', 800, true, false, 'C', 'strong', '2026-12-19T14:30:00Z')
      ];
      await start(list);
      expect(grid().view.map((r: any) => r.ALARM_ID)).toEqual(['strong', 'early', 'late']);
    });

    it('Event Time descending turns the last two round', async () => {
      const props = clone();
      props.sort.SORT_BY_FIELD_ASC_DESC = 'DESC';
      const list = [
        alarm('early', 501, true, false, 'A', 'earlier', '2026-12-19T14:01:00Z'),
        alarm('late', 501, true, false, 'B', 'later', '2026-12-19T14:59:00Z')
      ];
      await start(list, props);
      expect(grid().view.map((r: any) => r.ALARM_ID)).toEqual(['late', 'early']);
    });
  });

  describe('Status Bar tab: the information panel', () => {
    it('shows the panels set to Y, in their order', async () => {
      await start();
      expect(panels()).toEqual(['connected', 'total', 'unack', 'ack', 'normalUnack', 'event', 'fault', 'ignored']);
    });

    it('counts the alarms of each state', async () => {
      await start();
      expect(count('total')).toBe('4');
      expect(count('unack')).toBe('3');
      expect(count('ack')).toBe('1');
      expect(count('normalUnack')).toBe('0');
      expect(count('event')).toBe('0');
      expect(count('fault')).toBe('0');
      expect(count('ignored')).toBe('0');
    });

    it('counts follow the alarms', async () => {
      await start();
      await giveAlarms([alarm('a', 751, true, true, 'PKG_9012', 'LOLO', '2026-12-19T14:50:00Z')]);
      expect(count('unack')).toBe('0');
      expect(count('ack')).toBe('1');
    });

    it('shows Server Status Connected when connected and Disconnected when not', async () => {
      await start();
      expect(panels()).toContain('connected');
      expect(panels()).not.toContain('disconnected');
      const props = clone();
      props.statusBarPanel.data.filter((p: any) => /Disconnectd/.test(p.SHOW_COLUMN_FIELD)).forEach((p: any) => p.SHOW_COLUMN_BUTTON_PANEL = 'Y');
      await start(sample(), props, true, false);
      expect(panels()).toContain('disconnected');
      expect(panels()).not.toContain('connected');
    });

    it('a panel that is set to N is not shown', async () => {
      const props = clone();
      props.statusBarPanel.data.filter((p: any) => p.SHOW_COLUMN_FIELD === 'Alarm Fault').forEach((p: any) => p.SHOW_COLUMN_BUTTON_PANEL = 'N');
      await start(sample(), props);
      expect(panels()).not.toContain('fault');
    });

    it('draws the icon of the setup for each panel', async () => {
      await start();
      const withIcon = ['Server Status Connectd', 'Alarm Queue', 'In Alarm and Unacknowledged', 'In Alarm and Acknowledged', 'Normal and Unacknowledged alarms', 'Event Active', 'Alarm Fault', 'Ignore Unknown Messages']
        .filter(field => !!bannerProperties.statusBarPanel.data.find(p => p.SHOW_COLUMN_FIELD === field)?.IMAGE_ICON);
      expect(el.querySelectorAll('[data-banner-panel] img').length).toBe(withIcon.length);
      expect(el.querySelector('[data-banner-panel="total"] img')).toBeNull();
      expect(el.querySelector('[data-banner-panel="unack"] img')).not.toBeNull();
    });
  });

  describe('Status Bar tab: the buttons', () => {
    it('shows the buttons set to Y, in their order', async () => {
      await start();
      expect(buttons()).toEqual(['Acknowledge', 'Run Alarm Command', 'Run Alarm and Event Summary', 'Refresh']);
    });

    it('shows the others when they are set to Y, and only the Audible button that tells the state of the bell', async () => {
      const props = clone();
      props.statusBarButton.data.forEach((b: any) => b.SHOW_COLUMN_BUTTON_PANEL = 'Y');
      await start(sample(), props);
      expect(buttons()).toEqual(['Acknowledge', 'Acknowledge with comment', 'Shelve', 'Silence All Alarms', 'Audible Sound Enabled', 'Run Alarm Command', 'Run Alarm and Event Summary', 'Refresh']);
      button('Audible Sound Enabled').click();
      await settle();
      expect(buttons()).toContain('Audible Sound Disabled');
      expect(buttons()).not.toContain('Audible Sound Enabled');
      button('Audible Sound Disabled').click();
      await settle();
      expect(buttons()).toContain('Audible Sound Enabled');
    });

    it('draws the icon of the setup for each button', async () => {
      await start();
      expect(el.querySelectorAll('[data-banner-button] img').length).toBe(4);
    });

    it('Acknowledge needs a selected alarm, then sends it', async () => {
      await start();
      expect(button('Acknowledge').disabled).toBeTrue();
      await clickRow(0);
      expect(button('Acknowledge').disabled).toBeFalse();
      button('Acknowledge').click();
      expect(actions.length).toBe(1);
      expect(actions[0].action).toBe('acknowledge');
      expect(actions[0].rows[0].ALARM_ID).toBe(grid().view[0].ALARM_ID);
    });

    it('Acknowledge with comment sends the comment; Cancel sends nothing', async () => {
      const props = clone();
      props.statusBarButton.data.filter((b: any) => b.SHOW_COLUMN_FIELD === 'Acknowledge with comment').forEach((b: any) => b.SHOW_COLUMN_BUTTON_PANEL = 'Y');
      await start(sample(), props);
      await clickRow(0);
      const prompt = spyOn(window, 'prompt').and.returnValue('checked by me');
      button('Acknowledge with comment').click();
      expect(actions.length).toBe(1);
      expect(actions[0].action).toBe('acknowledgeWithComment');
      expect(actions[0].comment).toBe('checked by me');
      prompt.and.returnValue(null);
      button('Acknowledge with comment').click();
      expect(actions.length).toBe(1);
    });

    it('Shelve hides the alarm for the time and it comes back', fakeAsync(() => {
      fixture = TestBed.createComponent(ScdAlarmEventBannerComponent);
      banner = fixture.componentInstance;
      banner.alarms = sample();
      banner.running = true;
      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();
      const g = banner.grid;
      g.onRowClick({ dataItem: g.view[0] });
      const shelved = g.view[0].ALARM_ID;
      spyOn(window, 'prompt').and.returnValue('2');
      g.buttonClick('Shelve');
      expect(g.view.some((r: any) => r.ALARM_ID === shelved)).toBeFalse();
      expect(g.view.length).toBe(3);
      tick(2 * 60000 + 100);
      expect(g.view.some((r: any) => r.ALARM_ID === shelved)).toBeTrue();
      fixture.destroy();
    }));

    it('Shelve with a wrong time or Cancel does nothing', async () => {
      await start();
      await clickRow(0);
      const prompt = spyOn(window, 'prompt').and.returnValue('abc');
      grid().buttonClick('Shelve');
      expect(grid().view.length).toBe(4);
      prompt.and.returnValue(null);
      grid().buttonClick('Shelve');
      expect(grid().view.length).toBe(4);
    });

    it('Silence All Alarms stops the sound that is playing', async () => {
      await start();
      const audio = { pause: jasmine.createSpy('pause') };
      (grid() as any).audios.push(audio);
      grid().buttonClick('Silence All Alarms');
      expect(audio.pause).toHaveBeenCalled();
    });

    it('Run Alarm and Event Summary sends the command of the General tab', async () => {
      const props = clone();
      props.General.COMMAND = 'Display "Alarm Summary"';
      await start(sample(), props);
      button('Run Alarm and Event Summary').click();
      expect(actions.length).toBe(1);
      expect(actions[0].action).toBe('runSummaryCommand');
      expect(actions[0].command).toBe('Display "Alarm Summary"');
    });

    it('Run Alarm Command needs a selected alarm, then sends it', async () => {
      await start();
      expect(button('Run Alarm Command').disabled).toBeTrue();
      await clickRow(1);
      button('Run Alarm Command').click();
      expect(actions.length).toBe(1);
      expect(actions[0].action).toBe('runAlarmCommand');
    });

    it('Refresh takes the alarms again', async () => {
      await start();
      grid().stop();
      await giveAlarms([alarm('z', 900, true, false, 'ONLY', 'only', '2026-12-19T15:00:00Z')]);
      expect(grid().view.length).toBe(4);
      button('Refresh').click();
      await settle();
      expect(grid().view.map((r: any) => r.ALARM_ID)).toEqual(['z']);
    });
  });

  describe('General tab: row double-click action', () => {
    it('No Action does nothing', async () => {
      await start();
      grid().onRowDblClick(grid().view[0]);
      expect(actions.length).toBe(0);
    });

    it('Acknowledge acknowledges the alarm', async () => {
      const props = clone();
      props.General.ROW_DOUBLE_CLICK_ACTION = 'Acknowledge Alarm';
      await start(sample(), props);
      grid().onRowDblClick(grid().view[0]);
      expect(actions.map(a => a.action)).toEqual(['acknowledge']);
    });

    it('Run Alarm and Event Summary Command runs the command of the General tab', async () => {
      const props = clone();
      props.General.ROW_DOUBLE_CLICK_ACTION = 'Run Alarm and Event Summary Command';
      props.General.COMMAND = 'Display "S"';
      await start(sample(), props);
      grid().onRowDblClick(grid().view[0]);
      expect(actions.map(a => a.action)).toEqual(['runSummaryCommand']);
      expect(actions[0].command).toBe('Display "S"');
    });

    it('Run Alarm Command runs the alarm command', async () => {
      const props = clone();
      props.General.ROW_DOUBLE_CLICK_ACTION = 'Run Alarm Command';
      await start(sample(), props);
      grid().onRowDblClick(grid().view[0]);
      expect(actions.map(a => a.action)).toEqual(['runAlarmCommand']);
    });
  });

  describe('Edit mode', () => {
    it('shows no alarms while the display is in Edit mode, and the status bar counts are 0', async () => {
      await start(sample(), bannerProperties, false);
      expect(rows().length).toBe(0);
      expect(count('total')).toBe('0');
      expect(count('unack')).toBe('0');
    });

    it('shows them when it runs', async () => {
      await start(sample(), bannerProperties, true);
      expect(rows().length).toBe(4);
    });
  });
});
