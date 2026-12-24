import { TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { DEFAULT_BROWSER_URL, ScdWebBrowserComponent, browserAddress } from './scd-web-browser.component';

describe('Web Browser shape', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ declarations: [ScdWebBrowserComponent], imports: [CommonModule] }).compileComponents();
  });

  const create = (url: string) => {
    const fixture = TestBed.createComponent(ScdWebBrowserComponent);
    fixture.componentRef.setInput('url', url);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  };

  it('accepts http and https and adds https to a bare host', () => {
    expect(browserAddress('http://plant.local/page')).toBe('http://plant.local/page');
    expect(browserAddress(' example.com ')).toBe('https://example.com/');
    expect(browserAddress('localhost:4200/diagram')).toBe('https://localhost:4200/diagram');
    expect(browserAddress(DEFAULT_BROWSER_URL)).toBe(DEFAULT_BROWSER_URL);
  });

  it('refuses other kinds of address', () => {
    for (const bad of ['javascript:alert(1)', 'data:text/html,<b>x</b>', 'file:///c:/x', '', '   ']) {
      expect(browserAddress(bad)).withContext(bad).toBe('');
    }
  });

  it('shows the site of the initial URL in a sandboxed frame', () => {
    const { el } = create('https://example.com/');
    const frame = el.querySelector('iframe') as HTMLIFrameElement;
    expect(frame.getAttribute('src')).toBe('https://example.com/');
    expect(frame.getAttribute('sandbox')).toContain('allow-scripts');
    expect((el.querySelector('[data-browser-open]') as HTMLAnchorElement).href).toBe('https://example.com/');
  });

  it('keeps the same frame while the URL does not change, and loads again when it does', () => {
    const { fixture, el } = create('https://example.com/');
    const source = fixture.componentInstance.source;
    fixture.componentRef.setInput('url', 'https://example.com/');
    fixture.detectChanges();
    expect(fixture.componentInstance.source).toBe(source);
    fixture.componentRef.setInput('url', 'https://example.org/');
    fixture.detectChanges();
    expect(el.querySelector('iframe')?.getAttribute('src')).toBe('https://example.org/');
  });

  it('shows a message instead of a frame for an address that is not allowed', () => {
    const { el } = create('javascript:alert(1)');
    expect(el.querySelector('iframe')).toBeNull();
    expect(el.querySelector('[data-browser-empty]')?.textContent).toContain('http or https');
  });
});
