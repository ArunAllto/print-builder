import { Component, inject, output, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CanvasStateService } from '../../core/services/canvas-state.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-template-gallery-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="position-fixed pb-inset-0" style="z-index: 1100;" (click)="close.emit()">
      <div class="position-absolute pb-inset-0" style="background: rgba(15,23,42,0.3); backdrop-filter: blur(4px);"></div>
      <div class="position-absolute end-0 top-0 bottom-0 bg-white d-flex flex-column pb-offcanvas-right pb-shadow-xl" style="width: 620px;" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="d-flex align-items-center justify-content-between px-4 py-3 border-bottom flex-shrink-0" style="border-color: var(--pb-slate-200);">
          <div class="d-flex align-items-center gap-2">
            <div class="d-flex align-items-center justify-content-center rounded-3" style="width: 32px; height: 32px; background: var(--ct-primary-50);">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ct-primary)" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
            </div>
            <h3 class="m-0 fw-bold" style="font-size: 14px;">{{ mode === 'template' ? 'Template' : 'Layout' }}</h3>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button class="bg-transparent border-0 pb-cursor-pointer" style="color: var(--pb-slate-400);">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </button>
            <button (click)="close.emit()" class="bg-transparent border-0 pb-cursor-pointer" style="font-size: 22px; color: var(--pb-slate-400);">&times;</button>
          </div>
        </div>

        <!-- Tabs (only for templates) -->
        @if (mode === 'template') {
          <div class="d-flex gap-1 px-4 py-2 border-bottom flex-shrink-0" style="border-color: var(--pb-slate-100);">
            <button (click)="activeTab = 'team'" class="px-3 fw-semibold pb-cursor-pointer pb-transition"
              style="padding-top: 6px; padding-bottom: 6px; border-radius: 8px; font-size: 11px;"
              [style.background]="activeTab === 'team' ? '#EFF6FF' : '#fff'"
              [style.border]="activeTab === 'team' ? '1px solid #BFDBFE' : '1px solid var(--pb-slate-200)'"
              [style.color]="activeTab === 'team' ? '#1D4ED8' : 'var(--pb-slate-500)'">
              Created by Team
            </button>
            <button (click)="activeTab = 'sample'" class="px-3 fw-semibold pb-cursor-pointer pb-transition"
              style="padding-top: 6px; padding-bottom: 6px; border-radius: 8px; font-size: 11px;"
              [style.background]="activeTab === 'sample' ? '#EFF6FF' : '#fff'"
              [style.border]="activeTab === 'sample' ? '1px solid #BFDBFE' : '1px solid var(--pb-slate-200)'"
              [style.color]="activeTab === 'sample' ? '#1D4ED8' : 'var(--pb-slate-500)'">
              Sample Template
            </button>
          </div>
        }

        <!-- Body -->
        <div class="flex-grow-1 overflow-auto px-4 py-3">
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px;">
            @for (item of getItems(); track item.name) {
              <div (click)="selectItem(item)" class="pb-cursor-pointer pb-transition overflow-hidden" style="border-radius: 12px; border: 2px solid transparent;"
                [style.border-color]="selectedItem === item ? '#3F7CFE' : 'transparent'"
                [style.box-shadow]="selectedItem === item ? '0 0 0 3px rgba(63,124,254,0.15)' : '0 2px 8px rgba(0,0,0,0.06)'">
                <!-- Preview image area -->
                <div class="d-flex align-items-center justify-content-center" style="height: 140px; background: linear-gradient(135deg, #3F7CFE20, #6596FE30);">
                  <div class="bg-white rounded shadow-sm d-flex align-items-center justify-content-center" style="width: 80%; height: 85%; overflow: hidden;">
                    <div style="width: 90%; height: 90%; background: #F8FAFC; border-radius: 4px; padding: 6px;">
                      <div style="height: 12px; background: var(--ct-primary); border-radius: 2px; margin-bottom: 4px;"></div>
                      <div style="height: 4px; background: #E2E8F0; border-radius: 1px; margin-bottom: 3px; width: 70%;"></div>
                      <div style="height: 4px; background: #E2E8F0; border-radius: 1px; margin-bottom: 3px; width: 50%;"></div>
                      <div style="height: 20px; background: #F1F5F9; border-radius: 2px; margin-bottom: 3px; border: 1px solid #E2E8F0;"></div>
                      <div style="height: 4px; background: #E2E8F0; border-radius: 1px; width: 60%;"></div>
                    </div>
                  </div>
                </div>
                <!-- Info -->
                <div class="px-3 py-2 bg-white">
                  <span class="fw-semibold rounded-pill px-2" style="font-size: 9px; padding-top: 2px; padding-bottom: 2px;"
                    [style.background]="mode === 'template' ? '#EFF6FF' : '#F0FDF4'"
                    [style.color]="mode === 'template' ? '#3B82F6' : '#16A34A'">
                    {{ mode === 'template' ? 'Template' : 'Layouts' }}
                  </span>
                  <div class="fw-bold mt-1" style="font-size: 12px;">{{ item.name }}</div>
                  <div style="font-size: 9px; color: var(--pb-slate-400);">Modified {{ item.date }}</div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class TemplateGalleryPanelComponent {
  @Input() mode: 'template' | 'layout' = 'template';
  close = output<void>();
  private state = inject(CanvasStateService);
  private toast = inject(ToastService);

  activeTab = 'sample';
  selectedItem: any = null;

  templates = [
    { name: 'Invoice', date: '28-Feb-25 | 10.00 AM' },
    { name: 'Purchase plan receipts', date: '28-Feb-25 | 10.00 AM' },
    { name: 'Repair form', date: '28-Feb-25 | 10.00 AM' },
    { name: 'Credits Receipts', date: '28-Feb-25 | 10.00 AM' },
    { name: 'B2B Invoice', date: '28-Feb-25 | 10.00 AM' },
  ];

  layouts = [
    { name: 'Layout 1', date: '28-Feb-25 | 10.00 AM' },
    { name: 'Layout 2', date: '28-Feb-25 | 10.00 AM' },
    { name: 'Layout 3', date: '28-Feb-25 | 10.00 AM' },
    { name: 'Layout 4', date: '28-Feb-25 | 10.00 AM' },
  ];

  getItems() { return this.mode === 'template' ? this.templates : this.layouts; }

  selectItem(item: any): void {
    this.selectedItem = item;
    this.toast.show(`${item.name} selected!`);
    this.close.emit();
  }
}
