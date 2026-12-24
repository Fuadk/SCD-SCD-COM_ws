import { Component, Input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

/** The site a new Web Browser shape shows. */
export const DEFAULT_BROWSER_URL = 'https://en.wikipedia.org/wiki/SCADA';

/** The address as the browser may open it: http and https only; "https://" is added to a bare host name. Empty when not allowed. */
export function browserAddress(value: unknown): string {
  const text = String(value ?? '').trim();
  if (!text) { return ''; }
  const full = /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(full);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

/**
 * The Web Browser shape while the display runs: the site of its URL in a frame. A site can forbid being shown inside another page
 * (X-Frame-Options); such a site stays blank, so "Open" shows the address in a tab of its own.
 */
@Component({
  selector: 'app-scd-web-browser',
  standalone: false,
  template: `
    <div class="bar">
      <span class="address" data-browser-address [title]="address">{{ address || 'No address' }}</span>
      <button type="button" (click)="reload()" [disabled]="!address" data-browser-reload title="Load the page again">Reload</button>
      <a *ngIf="address" [href]="address" target="_blank" rel="noopener noreferrer" data-browser-open title="Open in a new tab">Open</a>
    </div>
    <iframe *ngIf="source && shown; else empty" [src]="source" title="Web Browser" data-browser-frame
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerpolicy="no-referrer"></iframe>
    <ng-template #empty><div class="empty" data-browser-empty>{{ address ? '' : 'Enter an http or https address in the properties of the shape.' }}</div></ng-template>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; width: 100%; height: 100%; background: #fff; }
    .bar { flex: 0 0 auto; display: flex; align-items: center; gap: 6px; padding: 2px 6px; border-bottom: 1px solid #b0b0b0; background: #e4e2dc; font: 12px Arial, sans-serif; }
    .address { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; background: #fff; border: 1px solid #b0b0b0; padding: 1px 6px; }
    iframe { flex: 1 1 auto; width: 100%; border: 0; }
    .empty { padding: 8px; font: 12px Arial, sans-serif; color: #555; }
  `]
})
export class ScdWebBrowserComponent {
  public address = '';
  public source: SafeResourceUrl | null = null;
  public shown = true;

  constructor(private readonly sanitizer: DomSanitizer) {}

  /** The address of the shape. The frame is given a new source only when the address changes, so it does not load again and again. */
  @Input() public set url(value: string) {
    const next = browserAddress(value);
    if (next !== this.address) {
      this.address = next;
      // Only http and https addresses get this far (browserAddress).
      this.source = next ? this.sanitizer.bypassSecurityTrustResourceUrl(next) : null;
    }
  }

  public reload(): void {
    this.shown = false;
    setTimeout(() => this.shown = true);
  }
}
