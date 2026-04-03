import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-print-settings-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="position-fixed pb-inset-0 d-flex align-items-center justify-content-center" style="z-index: 1100; background: rgba(15,23,42,0.5); backdrop-filter: blur(12px);">
      <div class="bg-white p-4 pb-shadow-xl" style="width: 380px; border-radius: 16px;">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h3 class="m-0 fw-bold" style="font-size: 15px;">Print Settings</h3>
          <button (click)="close.emit()" class="bg-transparent border-0 pb-cursor-pointer" style="font-size: 18px; color: var(--pb-slate-400);">&times;</button>
        </div>

        <!-- Copies -->
        <div class="d-flex align-items-center justify-content-between mb-2">
          <label class="fw-medium" style="font-size: 11px; color: var(--pb-slate-500);">Copies</label>
          <input type="number" min="1" [(ngModel)]="cfg.copies" class="pb-input" style="width: 60px;" />
        </div>

        <!-- Color -->
        <div class="d-flex align-items-center justify-content-between mb-2">
          <label class="fw-medium" style="font-size: 11px; color: var(--pb-slate-500);">Color</label>
          <select [(ngModel)]="cfg.color" class="pb-input" style="width: 110px; font-size: 10px;">
            <option value="color">Color</option>
            <option value="grayscale">Grayscale</option>
          </select>
        </div>

        <!-- Quality -->
        <div class="d-flex align-items-center justify-content-between mb-2">
          <label class="fw-medium" style="font-size: 11px; color: var(--pb-slate-500);">Quality</label>
          <select [(ngModel)]="cfg.quality" class="pb-input" style="width: 110px; font-size: 10px;">
            <option value="draft">Draft</option>
            <option value="standard">Standard</option>
            <option value="high">High</option>
          </select>
        </div>

        <!-- Bleed -->
        <div class="d-flex align-items-center justify-content-between mb-2">
          <label class="fw-medium" style="font-size: 11px; color: var(--pb-slate-500);">Include Bleed</label>
          <div (click)="cfg.bleed = !cfg.bleed" class="position-relative pb-cursor-pointer pb-transition" style="width: 38px; height: 20px; border-radius: 12px;"
            [style.background]="cfg.bleed ? '#2563EB' : '#E2E8F0'">
            <div class="position-absolute bg-white rounded-circle shadow-sm pb-transition"
              style="width: 14px; height: 14px; top: 3px;"
              [style.left.px]="cfg.bleed ? 21 : 3"></div>
          </div>
        </div>

        <!-- Crop -->
        <div class="d-flex align-items-center justify-content-between mb-2">
          <label class="fw-medium" style="font-size: 11px; color: var(--pb-slate-500);">Crop Marks</label>
          <div (click)="cfg.crop = !cfg.crop" class="position-relative pb-cursor-pointer pb-transition" style="width: 38px; height: 20px; border-radius: 12px;"
            [style.background]="cfg.crop ? '#2563EB' : '#E2E8F0'">
            <div class="position-absolute bg-white rounded-circle shadow-sm pb-transition"
              style="width: 14px; height: 14px; top: 3px;"
              [style.left.px]="cfg.crop ? 21 : 3"></div>
          </div>
        </div>

        <!-- Buttons -->
        <div class="d-flex gap-2 mt-3">
          <button (click)="close.emit()" class="flex-grow-1 text-center pb-cursor-pointer fw-semibold" style="padding: 6px 0; border-radius: 8px; border: 1px solid var(--pb-slate-200); background: #fff; color: var(--pb-slate-600); font-size: 11px;">Cancel</button>
          <button (click)="onPrint()" class="flex-grow-1 text-center pb-cursor-pointer fw-bold text-white shadow" style="padding: 6px 0; border-radius: 8px; border: none; background: linear-gradient(135deg, #2563EB, #60A5FA); font-size: 11px;">&#x2713; Print</button>
        </div>
      </div>
    </div>
  `,
})
export class PrintSettingsModalComponent {
  close = output<void>();
  private toast = inject(ToastService);

  cfg = { copies: 1, color: 'color', quality: 'high', bleed: true, crop: true };

  onPrint(): void {
    this.close.emit();
    this.toast.show('Sent to print!');
  }
}
