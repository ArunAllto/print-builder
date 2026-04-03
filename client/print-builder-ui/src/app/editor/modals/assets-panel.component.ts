import { Component, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CanvasStateService } from '../../core/services/canvas-state.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-assets-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="position-fixed pb-inset-0" style="z-index: 1100;" (click)="close.emit()">
      <div class="position-absolute pb-inset-0" style="background: rgba(15,23,42,0.3); backdrop-filter: blur(4px);"></div>
      <div class="position-absolute end-0 top-0 bottom-0 bg-white d-flex flex-column pb-offcanvas-right pb-shadow-xl" style="width: 560px;" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="d-flex align-items-center justify-content-between px-4 py-3 border-bottom flex-shrink-0" style="border-color: var(--pb-slate-200);">
          <div class="d-flex align-items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="1.8"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>
            <h3 class="m-0 fw-bold" style="font-size: 14px;">Assets</h3>
          </div>
          <div class="d-flex align-items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.8" class="pb-cursor-pointer"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <button (click)="close.emit()" class="bg-transparent border-0 pb-cursor-pointer" style="font-size: 20px; color: var(--pb-slate-400);">&times;</button>
          </div>
        </div>

        <!-- Category Tabs -->
        <div class="d-flex gap-2 px-4 border-bottom flex-shrink-0 overflow-auto" style="padding-top: 10px; padding-bottom: 10px; border-color: var(--pb-slate-100);">
          @for (cat of categories; track cat.key) {
            <button (click)="activeCategory = cat.key" class="px-3 fw-semibold pb-cursor-pointer text-nowrap pb-transition"
              style="padding-top: 6px; padding-bottom: 6px; border-radius: 8px; font-size: 10px;"
              [style.background]="activeCategory === cat.key ? '#3B82F6' : '#fff'"
              [style.border]="activeCategory === cat.key ? '1px solid #3B82F6' : '1px solid var(--pb-slate-200)'"
              [style.color]="activeCategory === cat.key ? '#fff' : 'var(--pb-slate-500)'">
              {{ cat.label }}
            </button>
          }
        </div>

        <!-- Search -->
        <div class="px-4 py-2 border-bottom flex-shrink-0 d-flex justify-content-end" style="border-color: var(--pb-slate-100);">
          <div class="position-relative">
            <input [(ngModel)]="searchQuery" placeholder="Search" class="pb-input" style="padding: 6px 12px; padding-right: 32px; border-radius: 8px; width: 192px;" />
            <svg class="position-absolute" style="right: 10px; top: 50%; transform: translateY(-50%); color: var(--pb-slate-400);" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
        </div>

        <!-- Asset Grid -->
        <div class="flex-grow-1 overflow-auto p-4">
          @if (getFilteredAssets().length === 0) {
            <div class="d-flex flex-column align-items-center justify-content-center" style="height: 256px; color: var(--pb-slate-300);">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-3"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>
              <span class="fw-semibold" style="font-size: 12px; color: var(--pb-slate-400);">No assets found</span>
              <span class="mt-1" style="font-size: 10px; color: var(--pb-slate-300);">Upload assets from the Assets page</span>
            </div>
          } @else {
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;">
              @for (asset of getFilteredAssets(); track asset.name) {
                <div (click)="insertAsset(asset)" class="overflow-hidden pb-cursor-pointer pb-transition position-relative pb-template-card"
                  [class.active]="selectedAsset === asset">
                  <!-- Checkbox -->
                  <div class="position-absolute d-flex align-items-center justify-content-center rounded-circle pb-transition" style="top: 8px; right: 8px; width: 20px; height: 20px; z-index: 10;"
                    [style.border]="selectedAsset === asset ? '2px solid #3B82F6' : '2px solid var(--pb-slate-300)'"
                    [style.background]="selectedAsset === asset ? '#3B82F6' : '#fff'"
                    [style.opacity]="selectedAsset === asset ? '1' : '0'">
                    @if (selectedAsset === asset) {
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                    }
                  </div>
                  <div class="d-flex align-items-center justify-content-center p-3" style="height: 100px;" [style.background]="asset.bg">
                    @if (asset.type === 'placeholder') {
                      <div class="w-100 h-100 d-flex align-items-center justify-content-center rounded-3" style="font-size: 1.875rem;" [style.background]="asset.color">
                        {{ asset.emoji }}
                      </div>
                    } @else {
                      <div class="w-100 h-100 d-flex align-items-center justify-content-center rounded-3 fw-bold text-white" style="font-size: 14px;" [style.background]="asset.color">
                        {{ asset.initials }}
                      </div>
                    }
                  </div>
                  <div class="px-3 py-2 bg-white text-center fw-medium text-truncate" style="font-size: 10px; color: var(--pb-slate-600);">{{ asset.name }}</div>
                </div>
              }
            </div>
          }
        </div>

        <!-- Footer -->
        <div class="d-flex align-items-center justify-content-end gap-3 px-4 py-3 border-top flex-shrink-0" style="border-color: var(--pb-slate-200);">
          <button (click)="close.emit()" class="px-4 py-2 fw-semibold pb-cursor-pointer pb-transition" style="border-radius: 8px; border: 1px solid var(--pb-slate-200); background: #fff; color: var(--pb-slate-600); font-size: 11px;">
            Cancel
          </button>
          <button (click)="submit()" class="px-4 py-2 fw-bold text-white pb-cursor-pointer border-0 shadow pb-transition" style="border-radius: 8px; background: linear-gradient(to right, #2563EB, #3B82F6); font-size: 11px;">
            Submit
          </button>
        </div>
      </div>
    </div>
  `,
})
export class AssetsPanelComponent {
  close = output<void>();
  private state = inject(CanvasStateService);
  private toast = inject(ToastService);

  activeCategory = 'logo';
  searchQuery = '';
  selectedAsset: any = null;

  categories = [
    { key: 'logo', label: 'Logo' },
    { key: 'icon', label: 'Icon' },
    { key: 'signature', label: 'Digital Signature' },
    { key: 'stamp', label: 'Digital Stamp/Seal' },
    { key: 'qrcode', label: 'QR Code' },
    { key: 'barcode', label: 'Barcode' },
    { key: 'watermark', label: 'Background Watermark/Image' },
  ];

  allAssets = [
    { name: 'company_logo', category: 'logo', type: 'placeholder', emoji: '', initials: 'CL', color: '#1E3A5F', bg: '#F1F5F9' },
    { name: 'brand_logo_dark', category: 'logo', type: 'color', emoji: '', initials: 'BL', color: '#7C3AED', bg: '#FAF5FF' },
    { name: 'business_icon', category: 'icon', type: 'placeholder', emoji: '\u{1F3E2}', initials: '', color: '', bg: '#EFF6FF' },
    { name: 'star_icon', category: 'icon', type: 'placeholder', emoji: '\u2B50', initials: '', color: '', bg: '#FFFBEB' },
    { name: 'phone_icon', category: 'icon', type: 'placeholder', emoji: '\u{1F4F1}', initials: '', color: '', bg: '#F0FDF4' },
    { name: 'email_icon', category: 'icon', type: 'placeholder', emoji: '\u{1F4E7}', initials: '', color: '', bg: '#EFF6FF' },
    { name: 'authorized_signature', category: 'signature', type: 'placeholder', emoji: '\u270D\uFE0F', initials: '', color: '', bg: '#F8FAFC' },
    { name: 'director_signature', category: 'signature', type: 'placeholder', emoji: '\u{1F58A}\uFE0F', initials: '', color: '', bg: '#F8FAFC' },
    { name: 'company_seal', category: 'stamp', type: 'placeholder', emoji: '\u{1F50F}', initials: '', color: '', bg: '#FFF7ED' },
    { name: 'official_stamp', category: 'stamp', type: 'placeholder', emoji: '\u{1F4DB}', initials: '', color: '', bg: '#FFF1F2' },
    { name: 'product_qr', category: 'qrcode', type: 'placeholder', emoji: '\u{1F4F1}', initials: '', color: '', bg: '#EFF6FF' },
    { name: 'website_qr', category: 'qrcode', type: 'placeholder', emoji: '\u{1F310}', initials: '', color: '', bg: '#F0FDF4' },
    { name: 'product_barcode', category: 'barcode', type: 'placeholder', emoji: '\u{1F4CA}', initials: '', color: '', bg: '#F8FAFC' },
    { name: 'watermark_bg', category: 'watermark', type: 'placeholder', emoji: '\u{1F5BC}\uFE0F', initials: '', color: '', bg: '#FAF5FF' },
  ];

  getFilteredAssets(): any[] {
    return this.allAssets.filter(a =>
      a.category === this.activeCategory &&
      (!this.searchQuery || a.name.toLowerCase().includes(this.searchQuery.toLowerCase()))
    );
  }

  insertAsset(asset: any): void {
    this.selectedAsset = asset;
  }

  submit(): void {
    if (this.selectedAsset) {
      this.state.addElement('image', { text: this.selectedAsset.name });
      this.toast.show(`${this.selectedAsset.name} inserted!`);
      this.close.emit();
    }
  }
}
