import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TEMPLATE_PRESETS } from '../core/models/template.model';
import { CanvasStateService } from '../core/services/canvas-state.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pb-flex-col" style="min-height: 100vh; background: linear-gradient(to bottom, #EFF6FF, #fff); font-family: 'Inter', sans-serif;">
      <!-- Nav -->
      <nav class="d-flex align-items-center justify-content-between px-3 py-2 bg-white border-bottom position-sticky top-0" style="border-color: var(--pb-slate-200); z-index: 10;">
        <div class="d-flex align-items-center gap-2">
          <div class="d-flex align-items-center justify-content-center text-white fw-bold pb-text-sm" style="width: 36px; height: 36px; border-radius: 8px; background: linear-gradient(135deg, #2563EB, #60A5FA); font-weight: 800;">S</div>
          <span class="fw-bold" style="font-size: 16px;">SIONIQ</span>
          <span class="pb-font-bold rounded-pill" style="font-size: 9px; padding: 2px 8px; background: #EEF2FF; color: #4F46E5;">Print Builder v3</span>
        </div>
        <button (click)="goEditor()" class="d-flex align-items-center gap-1 px-3 text-white fw-bold border-0 pb-cursor-pointer shadow" style="padding-top: 6px; padding-bottom: 6px; border-radius: 8px; background: linear-gradient(135deg, #2563EB, #60A5FA); font-size: 11px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Template
        </button>
      </nav>

      <!-- Hero -->
      <div class="text-center px-3 mx-auto" style="padding-top: 44px; padding-bottom: 20px; max-width: 576px;">
        <h1 class="m-0" style="font-size: 1.875rem; font-weight: 800; line-height: 1.25;">
          Custom Print Template
          <span style="background: linear-gradient(to right, #2563EB, #9333EA); -webkit-background-clip: text; -webkit-text-fill-color: transparent;"> Builder</span>
        </h1>
        <p class="mt-2" style="color: var(--pb-slate-500); font-size: 13px;">Design print-ready templates with tables, QR codes, charts and more.</p>
      </div>

      <!-- Template Grid -->
      <div class="mx-auto pb-3" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 14px; padding-left: 24px; padding-right: 24px; padding-bottom: 44px; max-width: 820px;">
        <!-- Blank Canvas -->
        <div (click)="goEditor()" class="d-flex flex-column align-items-center justify-content-center bg-white pb-cursor-pointer pb-transition" style="border-radius: 12px; border: 2px dashed #C7D2FE; min-height: 150px;">
          <div class="d-flex align-items-center justify-content-center mb-2" style="width: 40px; height: 40px; border-radius: 12px; background: #EEF2FF; color: #2563EB;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </div>
          <span class="fw-bold pb-text-xs">Blank Canvas</span>
        </div>

        <!-- Template Cards -->
        @for (tpl of presets; track tpl.name) {
          <div (click)="goEditor()" class="bg-white pb-cursor-pointer pb-transition overflow-hidden" style="border-radius: 12px; border: 1px solid var(--pb-slate-200);">
            <div class="d-flex align-items-center justify-content-center" [style.background]="'linear-gradient(135deg,' + tpl.color + '08,' + tpl.color + '18)'" style="height: 88px;">
              <span style="font-size: 32px;">{{ tpl.icon }}</span>
            </div>
            <div class="px-2" style="padding-top: 10px; padding-bottom: 10px;">
              <div class="fw-bold pb-text-xs">{{ tpl.name }}</div>
              <div style="font-size: 9px; color: var(--pb-slate-400); margin-top: 2px;">{{ tpl.category }}</div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class HomeComponent {
  private router = inject(Router);
  private state = inject(CanvasStateService);
  presets = TEMPLATE_PRESETS;

  goEditor(): void {
    this.state.reset();
    this.router.navigate(['/editor']);
  }
}
