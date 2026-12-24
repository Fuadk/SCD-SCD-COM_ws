import { Group } from '@progress/kendo-drawing';
import { KendoDiagramComponent } from '../kendo-diagram/kendo-diagram.component';
import { defaultSymbolStates, resizeSymbolStates } from './symbol-model';

describe('Symbol shape', () => {
  /** The drawing and state code of the diagram, without building the whole editor. */
  const editor = (): any => {
    const c: any = Object.create(KendoDiagramComponent.prototype);
    c.blinkPhase = false;
    return c;
  };
  const shape = (value: number, extra: any = {}): any => ({
    libraryKind: 'symbol', width: 100, height: 100, symbolStates: defaultSymbolStates(), triggerType: 'Value', listTagValue: value, ...extra
  });
  const picture = (c: any, d: any): string => {
    const group = new Group();
    const drawn: any[] = [];
    group.append = ((...items: any[]) => { drawn.push(...items); }) as any;
    c.drawShape('symbol', group, 0, 0, 100, 100, d, {});
    return String(drawn.map(item => item?.options?.source ?? item?.drawingElement?.src?.() ?? '').find(Boolean) ?? '');
  };

  it('starts with three states, each with its own picture', () => {
    const states = defaultSymbolStates();
    expect(states.map(s => s.name)).toEqual(['Off', 'On', 'Fault']);
    expect(new Set(states.map(s => s.source)).size).toBe(3);
    expect(states.every(s => s.source.startsWith('data:image/svg+xml'))).toBeTrue();
  });

  it('changes the number of states and keeps the ones there are (1 to 20)', () => {
    const states = defaultSymbolStates();
    expect(resizeSymbolStates(states, 5).map(s => s.name)).toEqual(['Off', 'On', 'Fault', 'State3', 'State4']);
    expect(resizeSymbolStates(states, 5)[4].source).toBe(states[2].source);
    expect(resizeSymbolStates(states, 1).map(s => s.name)).toEqual(['Off']);
    expect(resizeSymbolStates(states, 99).length).toBe(20);
    expect(resizeSymbolStates(states, 0).length).toBe(1);
  });

  it('shows the picture of the state of its value', () => {
    const c = editor();
    const states = defaultSymbolStates();
    for (const value of [0, 1, 2]) {
      expect(picture(c, shape(value))).withContext(`value ${value}`).toBe(states[value].source);
    }
  });

  it('follows the live value of its tag', () => {
    const c = editor();
    expect(picture(c, shape(0, { __live: { value: 1 } }))).toBe(defaultSymbolStates()[1].source);
  });

  it('blinks only in a state that is set to blink', () => {
    const c = editor();
    expect(c.hasBlink(shape(0))).toBeFalse();
    expect(c.hasBlink(shape(2))).toBeTrue();
    c.blinkPhase = true;
    expect(picture(c, shape(2))).toBe('');
    expect(picture(c, shape(1))).not.toBe('');
  });
});
