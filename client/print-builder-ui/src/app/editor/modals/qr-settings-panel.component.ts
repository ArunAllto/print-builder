import { Component, inject, output, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CanvasStateService } from '../../core/services/canvas-state.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-qr-settings-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="position-fixed pb-inset-0" style="z-index: 1100;" (click)="close.emit()">
      <div class="position-absolute pb-inset-0" style="background: rgba(15,23,42,0.3); backdrop-filter: blur(4px);"></div>
      <div class="position-absolute top-0 bottom-0 end-0 bg-white d-flex flex-column pb-offcanvas-right pb-shadow-xl" style="width: 520px;" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="d-flex align-items-center justify-content-between px-4 border-bottom flex-shrink-0" style="padding-top: 14px; padding-bottom: 14px; border-color: var(--pb-slate-200);">
          <div class="d-flex align-items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="4" height="4"/></svg>
            <h3 class="m-0 fw-bold" style="font-size: 14px;">QR Code Setting</h3>
          </div>
          <button (click)="close.emit()" class="bg-transparent border-0 pb-cursor-pointer" style="font-size: 20px; color: var(--pb-slate-400);">&times;</button>
        </div>

        <!-- Body -->
        <div class="flex-grow-1 overflow-auto p-4">

          <!-- Color Option -->
          <div class="mb-4">
            <div class="d-flex align-items-center gap-2 mb-3">
              <div class="d-flex align-items-center justify-content-center rounded-circle" style="width: 20px; height: 20px; border: 2px solid #34D399;">
                <div class="rounded-circle" style="width: 8px; height: 8px; background: #34D399;"></div>
              </div>
              <span class="fw-bold" style="font-size: 13px; color: var(--pb-slate-800);">Color Option</span>
            </div>

            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
              <!-- Background -->
              <div class="p-3 pb-rounded-xl pb-border bg-white">
                <div class="fw-semibold mb-2" style="font-size: 11px; color: var(--pb-slate-500);">Background :</div>
                <div class="d-flex align-items-center gap-2">
                  <div class="position-relative">
                    <input type="color" [(ngModel)]="colors.background" class="position-absolute pb-inset-0 opacity-0 pb-cursor-pointer w-100 h-100" />
                    <div class="pb-cursor-pointer" style="width: 12px; height: 40px; border-radius: 9999px; border: 1px solid var(--pb-slate-300);" [style.background]="colors.background"></div>
                  </div>
                  <input [(ngModel)]="colors.background" class="pb-input flex-grow-1" style="font-family: monospace; font-size: 11px; padding: 6px 8px;" />
                </div>
              </div>

              <!-- Square -->
              <div class="p-3 pb-rounded-xl pb-border bg-white">
                <div class="fw-semibold mb-2" style="font-size: 11px; color: var(--pb-slate-500);">Square :</div>
                <div class="d-flex align-items-center gap-2">
                  <div class="position-relative">
                    <input type="color" [(ngModel)]="colors.square" class="position-absolute pb-inset-0 opacity-0 pb-cursor-pointer w-100 h-100" />
                    <div class="pb-cursor-pointer" style="width: 12px; height: 40px; border-radius: 9999px; border: 1px solid var(--pb-slate-300);" [style.background]="colors.square"></div>
                  </div>
                  <input [(ngModel)]="colors.square" class="pb-input flex-grow-1" style="font-family: monospace; font-size: 11px; padding: 6px 8px;" />
                </div>
              </div>

              <!-- Pixels -->
              <div class="p-3 pb-rounded-xl pb-border bg-white">
                <div class="fw-semibold mb-2" style="font-size: 11px; color: var(--pb-slate-500);">Pixels :</div>
                <div class="d-flex align-items-center gap-2">
                  <div class="position-relative">
                    <input type="color" [(ngModel)]="colors.pixels" class="position-absolute pb-inset-0 opacity-0 pb-cursor-pointer w-100 h-100" />
                    <div class="pb-cursor-pointer" style="width: 12px; height: 40px; border-radius: 9999px; border: 1px solid var(--pb-slate-300);" [style.background]="colors.pixels"></div>
                  </div>
                  <input [(ngModel)]="colors.pixels" class="pb-input flex-grow-1" style="font-family: monospace; font-size: 11px; padding: 6px 8px;" />
                </div>
              </div>
            </div>
          </div>

          <!-- Style Option -->
          <div class="mb-4">
            <div class="d-flex align-items-center gap-2 mb-3">
              <div class="rounded-circle" style="width: 20px; height: 20px; border: 2px solid #60A5FA;"></div>
              <span class="fw-bold" style="font-size: 13px; color: var(--pb-slate-800);">Style Option</span>
            </div>

            <div class="d-flex gap-4">
              <!-- Dots -->
              <div>
                <div class="fw-semibold mb-2" style="font-size: 11px; color: var(--pb-slate-500);">Dots :</div>
                <div class="d-flex flex-wrap gap-2" style="max-width: 130px">
                  <button (click)="selectedDot = 'square'" class="pb-style-btn" [class.active]="selectedDot === 'square'">
                    <svg width="22" height="22" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="1" [attr.fill]="selectedDot === 'square' ? '#2563EB' : '#1E293B'"/></svg>
                  </button>
                  <button (click)="selectedDot = 'round'" class="pb-style-btn" [class.active]="selectedDot === 'round'">
                    <svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" [attr.fill]="selectedDot === 'round' ? '#2563EB' : '#1E293B'"/></svg>
                  </button>
                  <button (click)="selectedDot = 'dots'" class="pb-style-btn" [class.active]="selectedDot === 'dots'">
                    <svg width="22" height="22" viewBox="0 0 24 24" [attr.fill]="selectedDot === 'dots' ? '#2563EB' : '#1E293B'">
                      <circle cx="5" cy="5" r="2.2"/><circle cx="12" cy="5" r="2.2"/><circle cx="19" cy="5" r="2.2"/>
                      <circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/>
                      <circle cx="5" cy="19" r="2.2"/><circle cx="12" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/>
                    </svg>
                  </button>
                  <button (click)="selectedDot = 'classy'" class="pb-style-btn" [class.active]="selectedDot === 'classy'">
                    <svg width="22" height="22" viewBox="0 0 24 24" [attr.fill]="selectedDot === 'classy' ? '#2563EB' : '#1E293B'">
                      <rect x="3" y="3" width="8" height="8" rx="0.5"/><rect x="13" y="3" width="8" height="8" rx="0.5"/>
                      <rect x="3" y="13" width="8" height="8" rx="0.5"/><rect x="13" y="13" width="8" height="8" rx="0.5"/>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Marker Border -->
              <div>
                <div class="fw-semibold mb-2" style="font-size: 11px; color: var(--pb-slate-500);">Marker Border :</div>
                <div class="d-flex gap-2">
                  <button (click)="selectedMarkerBorder = 'square'" class="pb-style-btn" [class.active]="selectedMarkerBorder === 'square'">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" [attr.stroke]="selectedMarkerBorder === 'square' ? '#2563EB' : '#1E293B'" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="1"/></svg>
                  </button>
                  <button (click)="selectedMarkerBorder = 'rounded'" class="pb-style-btn" [class.active]="selectedMarkerBorder === 'rounded'">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" [attr.stroke]="selectedMarkerBorder === 'rounded' ? '#2563EB' : '#1E293B'" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="4"/></svg>
                  </button>
                  <button (click)="selectedMarkerBorder = 'circle'" class="pb-style-btn" [class.active]="selectedMarkerBorder === 'circle'">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" [attr.stroke]="selectedMarkerBorder === 'circle' ? '#2563EB' : '#1E293B'" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg>
                  </button>
                </div>
              </div>

              <!-- Marker Center -->
              <div>
                <div class="fw-semibold mb-2" style="font-size: 11px; color: var(--pb-slate-500);">Marker Center :</div>
                <div class="d-flex gap-2">
                  <button (click)="selectedMarkerCenter = 'square'" class="pb-style-btn" [class.active]="selectedMarkerCenter === 'square'">
                    <svg width="22" height="22" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="1" [attr.fill]="selectedMarkerCenter === 'square' ? '#2563EB' : '#1E293B'"/></svg>
                  </button>
                  <button (click)="selectedMarkerCenter = 'circle'" class="pb-style-btn" [class.active]="selectedMarkerCenter === 'circle'">
                    <svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" [attr.fill]="selectedMarkerCenter === 'circle' ? '#2563EB' : '#1E293B'"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- QR Configuration -->
          <div>
            <div class="d-flex align-items-center justify-content-between mb-2">
              <div class="d-flex align-items-center gap-2">
                <div class="d-flex align-items-center justify-content-center rounded-circle" style="width: 20px; height: 20px; background: #D1FAE5;">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82"/></svg>
                </div>
                <span class="fw-bold" style="font-size: 13px; color: var(--pb-slate-800);">QR Configuration</span>
              </div>
              <button (click)="addConfigRow()" class="d-flex align-items-center gap-1 border-0 text-white fw-semibold pb-cursor-pointer pb-transition" style="padding: 6px 14px; border-radius: 8px; background: #3B82F6; font-size: 11px;">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Add
              </button>
            </div>
            <div>
              @for (row of configRows; let i = $index; track i) {
                <div class="d-flex align-items-center gap-2 px-3 mb-2" style="padding-top: 10px; padding-bottom: 10px; border-radius: 12px; background: var(--pb-slate-50); border: 1px solid var(--pb-slate-100);">
                  <span style="color: var(--pb-slate-300); cursor: grab; font-size: 12px;">&#x2630;</span>
                  <span class="fw-bold" style="font-size: 11px; color: var(--pb-slate-600); width: 20px;">{{ row.index }}</span>
                  <select [(ngModel)]="row.variant" class="pb-input flex-grow-1" style="font-size: 10px; padding: 6px 8px;">
                    <option value="">QR Variants</option>
                    <option value="url">URL</option><option value="text">Plain Text</option><option value="email">Email</option>
                    <option value="phone">Phone</option><option value="vcard">vCard</option><option value="wifi">WiFi</option>
                  </select>
                  <select [(ngModel)]="row.tag" class="pb-input flex-grow-1" style="font-size: 10px; padding: 6px 8px;">
                    <option value="">QR Tags</option>
                    <option value="product">Product</option><option value="invoice">Invoice</option><option value="payment">Payment</option>
                    <option value="contact">Contact</option><option value="website">Website</option>
                  </select>
                  <button (click)="removeConfigRow(i)" class="bg-transparent border-0 pb-cursor-pointer flex-shrink-0 pb-transition" style="color: #F87171;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                  </button>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="d-flex align-items-center justify-content-end gap-3 px-4 border-top flex-shrink-0" style="padding-top: 14px; padding-bottom: 14px; border-color: var(--pb-slate-200);">
          <button (click)="close.emit()" class="d-flex align-items-center justify-content-center border-0 pb-cursor-pointer pb-transition" style="width: 36px; height: 36px; border-radius: 50%; background: #FEF2F2; color: #EF4444;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"/></svg>
          </button>
          <button (click)="apply()" class="d-flex align-items-center gap-2 border-0 text-white fw-bold pb-cursor-pointer shadow-lg pb-transition" style="padding: 10px 24px; border-radius: 12px; background: linear-gradient(to right, #2563EB, #3B82F6); font-size: 12px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/></svg>
            Apply
          </button>
        </div>
      </div>
    </div>
  `,
})
export class QrSettingsPanelComponent {
  @Input() elementId!: number;
  close = output<void>();
  private state = inject(CanvasStateService);
  private toast = inject(ToastService);

  colors = { background: '#75a1ff', square: '#FFFFFF', pixels: '#000000' };
  selectedDot = 'round';
  selectedMarkerBorder = 'circle';
  selectedMarkerCenter = 'circle';

  configRows = [
    { index: 1, variant: '', tag: '' },
    { index: 2, variant: '', tag: '' },
    { index: 3, variant: '', tag: '' },
  ];

  addConfigRow(): void {
    this.configRows.push({ index: this.configRows.length + 1, variant: '', tag: '' });
  }

  removeConfigRow(i: number): void {
    if (this.configRows.length <= 1) return;
    this.configRows.splice(i, 1);
    this.configRows.forEach((r, idx) => r.index = idx + 1);
  }

  apply(): void {
    this.toast.show('QR settings applied!');
    this.close.emit();
  }
}
