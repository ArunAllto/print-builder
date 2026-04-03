import { Component, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CanvasStateService } from '../../core/services/canvas-state.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-header-template-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="position-fixed pb-inset-0" style="z-index: 1100;" (click)="close.emit()">
      <div class="position-absolute pb-inset-0" style="background: rgba(15,23,42,0.3); backdrop-filter: blur(4px);"></div>
      <div class="position-absolute end-0 top-0 bottom-0 bg-white d-flex flex-column pb-offcanvas-right pb-shadow-xl" style="width: 560px;" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="d-flex align-items-center justify-content-between px-4 py-3 border-bottom flex-shrink-0" style="border-color: var(--pb-slate-200);">
          <div class="d-flex align-items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="1.8"><rect x="3" y="3" width="18" height="6" rx="1"/><line x1="3" y1="13" x2="21" y2="13"/><line x1="3" y1="17" x2="15" y2="17"/></svg>
            <h3 class="m-0 fw-bold" style="font-size: 14px;">{{ mode === 'header' ? 'Header' : 'Footer' }} Template</h3>
          </div>
          <div class="d-flex align-items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.8" class="pb-cursor-pointer"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <button (click)="close.emit()" class="bg-transparent border-0 pb-cursor-pointer" style="font-size: 20px; color: var(--pb-slate-400);">&times;</button>
          </div>
        </div>

        <!-- Tabs -->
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
            Sample {{ mode === 'header' ? 'Header' : 'Footer' }}
          </button>
        </div>

        <!-- Body -->
        <div class="flex-grow-1 overflow-auto px-4 py-3">
          <!-- A4 Section -->
          <div class="mb-3">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="fw-bold" style="font-size: 12px; color: var(--pb-slate-700);">A4</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2" class="pb-cursor-pointer"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
              @for (tpl of a4Templates; track tpl.label) {
                <div (click)="selectTemplate(tpl)" class="overflow-hidden pb-cursor-pointer pb-transition pb-template-card"
                  [class.active]="selectedTemplate === tpl">
                  <div class="d-flex align-items-center px-3 text-white fw-bold" [style.background]="tpl.bg" style="height: 80px; font-size: 10px;">
                    <span>{{ tpl.title }}</span>
                    @if (tpl.subtitle) { <span class="ms-auto" style="font-size: 8px; opacity: 0.8;">{{ tpl.subtitle }}</span> }
                  </div>
                  <div class="px-3 py-2 bg-white fw-medium" style="font-size: 11px; color: var(--pb-slate-600);">{{ tpl.label }}</div>
                </div>
              }
            </div>
          </div>

          <!-- A5 Section -->
          <div class="mb-3">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="fw-bold" style="font-size: 12px; color: var(--pb-slate-700);">A5</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2" class="pb-cursor-pointer"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
              @for (tpl of a5Templates; track tpl.label) {
                <div (click)="selectTemplate(tpl)" class="overflow-hidden pb-cursor-pointer pb-transition pb-template-card"
                  [class.active]="selectedTemplate === tpl">
                  <div class="d-flex align-items-center px-3" [style.background]="tpl.bg" [style.color]="tpl.textColor || '#fff'" style="height: 70px; font-size: 9px;">
                    <div>
                      <div class="fw-bold" style="font-size: 10px;">{{ tpl.title }}</div>
                      @if (tpl.subtitle) { <div style="opacity: 0.7; font-size: 8px; margin-top: 2px;">{{ tpl.subtitle }}</div> }
                    </div>
                  </div>
                  <div class="px-3 py-2 bg-white fw-medium" style="font-size: 11px; color: var(--pb-slate-600);">{{ tpl.label }}</div>
                </div>
              }
            </div>
          </div>

          <!-- Custom Section -->
          <div>
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="fw-bold" style="font-size: 12px; color: var(--pb-slate-700);">Custom</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2" class="pb-cursor-pointer"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
              @for (tpl of customTemplates; track tpl.label) {
                <div (click)="selectTemplate(tpl)" class="overflow-hidden pb-cursor-pointer pb-transition pb-template-card"
                  [class.active]="selectedTemplate === tpl">
                  <div class="d-flex align-items-center px-3" [style.background]="tpl.bg" [style.color]="tpl.textColor || '#fff'" style="height: 70px; font-size: 9px;">
                    <div>
                      <div class="fw-bold" style="font-size: 11px;">{{ tpl.title }}</div>
                      @if (tpl.subtitle) { <div style="opacity: 0.7; font-size: 8px; margin-top: 2px;">{{ tpl.subtitle }}</div> }
                    </div>
                  </div>
                  <div class="px-3 py-2 bg-white fw-medium" style="font-size: 11px; color: var(--pb-slate-600);">{{ tpl.label }}</div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class HeaderTemplatePanelComponent {
  close = output<void>();
  mode: 'header' | 'footer' = 'header';
  activeTab = 'sample';
  selectedTemplate: any = null;

  private state = inject(CanvasStateService);
  private toast = inject(ToastService);

  a4Templates = [
    { label: 'Bill Header', title: 'BILL OF SUPPLY', subtitle: 'Mob: 9386098255', bg: 'linear-gradient(135deg, #7C3AED, #A78BFA)', textColor: '#fff' },
    { label: 'Bill of supply Header', title: 'INVOICE', subtitle: 'Your Company Name', bg: 'linear-gradient(135deg, #DC2626, #EF4444)', textColor: '#fff' },
    { label: 'Invoice Header', title: 'INVOICE', subtitle: 'ABN: 24567809454333', bg: '#FFFFFF', textColor: '#2563EB' },
    { label: 'Order booking Header', title: 'Your Business Name', subtitle: 'Invoice 2022435', bg: '#FFFFFF', textColor: '#1E293B' },
    { label: 'Purchase order Header', title: 'Sagun Jewellers', subtitle: '+91 1111 222 3333', bg: 'linear-gradient(135deg, #7C3AED, #581C87)', textColor: '#fff' },
  ];

  a5Templates = [
    { label: 'Compact Invoice', title: 'INVOICE', subtitle: 'Company Ltd.', bg: 'linear-gradient(90deg, #2563EB, #3B82F6)', textColor: '#fff' },
    { label: 'Simple Header', title: 'Business Name', subtitle: '', bg: '#F8FAFC', textColor: '#1E293B' },
  ];

  customTemplates = [
    { label: 'Invoice Header', title: 'INVOICE', subtitle: 'ABN: 24567809454333', bg: '#FFFFFF', textColor: '#2563EB' },
    { label: 'Quotation Header', title: 'Quotation', subtitle: 'Foobar Labs', bg: '#FFF7ED', textColor: '#EA580C' },
  ];

  selectTemplate(tpl: any): void {
    this.selectedTemplate = tpl;
    const pw = this.state.paperWidth();
    this.state.addElement('header', { w: pw - 40, h: 50, x: 20, y: 20 });
    this.toast.show(`${tpl.label} inserted!`);
    this.close.emit();
  }
}
