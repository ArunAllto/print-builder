import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CanvasStateService } from '../../core/services/canvas-state.service';
import { PAPER_SIZES } from '../../core/models/template.model';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-page-setup-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="position-fixed pb-inset-0 d-flex align-items-center justify-content-center" style="z-index: 1100; background: rgba(15,23,42,0.5); backdrop-filter: blur(12px);">
      <div class="bg-white p-4 pb-shadow-xl" style="width: 380px; border-radius: 16px;">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h3 class="m-0 fw-bold" style="font-size: 15px;">Page Setup</h3>
          <button (click)="close.emit()" class="bg-transparent border-0 pb-cursor-pointer" style="font-size: 18px; color: var(--pb-slate-400);">&times;</button>
        </div>

        <!-- Paper Size -->
        <div class="mb-2">
          <label class="d-block fw-medium mb-1" style="font-size: 11px; color: var(--pb-slate-500);">Paper Size</label>
          <select [(ngModel)]="settings.paperSize" class="pb-input w-100">
            @for (k of paperSizeKeys; track k) { <option [value]="k">{{ k }}</option> }
          </select>
        </div>

        <!-- Orientation -->
        <div class="mb-2">
          <label class="d-block fw-medium mb-1" style="font-size: 11px; color: var(--pb-slate-500);">Orientation</label>
          <div class="d-flex gap-2">
            @for (o of ['portrait', 'landscape']; track o) {
              <button (click)="settings.orientation = o"
                class="flex-grow-1 py-2 rounded fw-semibold pb-cursor-pointer text-capitalize"
                [style.border]="settings.orientation === o ? '2px solid #2563EB' : '1px solid var(--pb-slate-200)'"
                [style.background]="settings.orientation === o ? '#EEF2FF' : '#fff'"
                [style.color]="settings.orientation === o ? '#2563EB' : 'var(--pb-slate-500)'"
                style="font-size: 11px;">
                {{ o }}
              </button>
            }
          </div>
        </div>

        <!-- Margins -->
        <div class="mb-2">
          <label class="d-block fw-medium mb-1" style="font-size: 11px; color: var(--pb-slate-500);">Margins (mm)</label>
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;">
            @for (m of ['top', 'right', 'bottom', 'left']; track m) {
              <div>
                <span class="text-capitalize" style="font-size: 8px; color: var(--pb-slate-400);">{{ m }}</span>
                <input type="number" [(ngModel)]="settings.margins[m]" class="pb-input w-100" style="padding: 2px 6px; font-size: 10px;" />
              </div>
            }
          </div>
        </div>

        <button (click)="apply()" class="w-100 py-2 text-center text-white fw-bold pb-cursor-pointer shadow" style="border-radius: 8px; border: none; background: linear-gradient(135deg, #2563EB, #60A5FA); font-size: 11px;">
          &#x2713; Apply
        </button>
      </div>
    </div>
  `,
})
export class PageSetupModalComponent {
  close = output<void>();
  private state = inject(CanvasStateService);
  private toast = inject(ToastService);

  paperSizeKeys = Object.keys(PAPER_SIZES);

  settings: any;

  constructor() {
    const ps = this.state.pageSettings();
    this.settings = {
      paperSize: ps.paperSize,
      orientation: ps.orientation,
      margins: { ...ps.margins },
    };
  }

  apply(): void {
    this.state.pageSettings.set(this.settings);
    this.close.emit();
    this.toast.show('Page setup applied!');
  }
}
