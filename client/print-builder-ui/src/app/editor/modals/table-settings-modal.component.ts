import { Component, inject, output, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CanvasStateService } from '../../core/services/canvas-state.service';
import { ToastService } from '../../core/services/toast.service';
import { TemplateElement } from '../../core/models/element.model';

interface RowConfig {
  index: number;
  color: string;
  parent: string;
  dataset: string;
  groupBy: string;
  merge: boolean;
}

@Component({
  selector: 'app-table-settings-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="position-fixed pb-inset-0" style="z-index: 1100;" (click)="close.emit()">
      <div class="position-absolute pb-inset-0" style="background: rgba(15,23,42,0.3); backdrop-filter: blur(4px);"></div>
      <div class="position-absolute end-0 top-0 bottom-0 bg-white d-flex flex-column pb-offcanvas-right pb-shadow-xl" style="width: 600px;" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="d-flex align-items-center justify-content-between px-4 py-3 border-bottom flex-shrink-0" style="border-color: var(--pb-slate-200);">
          <div class="d-flex align-items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
            <h3 class="m-0 fw-bold" style="font-size: 14px;">Table Settings</h3>
          </div>
          <button (click)="close.emit()" class="bg-transparent border-0 pb-cursor-pointer" style="font-size: 20px; color: var(--pb-slate-400);">&times;</button>
        </div>

        <!-- Body -->
        <div class="flex-grow-1 overflow-auto px-4 py-3">
          <!-- Table Type -->
          <div class="mb-3">
            <label class="fw-medium d-block mb-1" style="font-size: 11px; color: var(--pb-slate-500);">Table Type :</label>
            <select [(ngModel)]="tableType" class="pb-input" style="width: 256px;">
              <option value="">Select Table Type</option>
              <option value="standard">Standard</option>
              <option value="totals">Totals</option>
              <option value="invoice">Invoice</option>
            </select>
          </div>

          <!-- Table Style -->
          <div class="mb-3">
            <div class="d-flex align-items-center gap-2 mb-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
              <span class="fw-bold text-uppercase" style="font-size: 11px; color: #2563EB;">Table Style</span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;">
              <!-- Header Color -->
              <div class="p-3 pb-rounded-lg pb-border">
                <div class="d-flex align-items-center justify-content-between mb-2">
                  <span class="fw-semibold" style="font-size: 10px; color: var(--pb-slate-600);">Header Color</span>
                  <button class="bg-transparent border-0 pb-cursor-pointer" style="color: #F87171;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                  </button>
                </div>
                <div class="d-flex align-items-center gap-2 mb-2">
                  <input type="color" [(ngModel)]="style.headerColor" class="border-0 rounded pb-cursor-pointer" style="width: 28px; height: 24px;" />
                  <input [(ngModel)]="style.headerColor" class="pb-input flex-grow-1" style="font-family: monospace; font-size: 10px;" />
                </div>
                <label class="d-flex align-items-center gap-2 pb-cursor-pointer" style="font-size: 10px; color: var(--pb-slate-500);">
                  <input type="checkbox" [(ngModel)]="style.headerAltRows" style="accent-color: #10B981; width: 14px; height: 14px;" />
                  Alternative Rows
                </label>
              </div>

              <!-- Text Color -->
              <div class="p-3 pb-rounded-lg pb-border">
                <div class="d-flex align-items-center justify-content-between mb-2">
                  <span class="fw-semibold" style="font-size: 10px; color: var(--pb-slate-600);">Text Color</span>
                  <button class="bg-transparent border-0 pb-cursor-pointer" style="color: #F87171;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                  </button>
                </div>
                <div class="d-flex align-items-center gap-2 mb-2">
                  <input type="color" [(ngModel)]="style.textColor" class="border-0 rounded pb-cursor-pointer" style="width: 28px; height: 24px;" />
                  <input [(ngModel)]="style.textColor" class="pb-input flex-grow-1" style="font-family: monospace; font-size: 10px;" />
                </div>
                <label class="d-flex align-items-center gap-2 pb-cursor-pointer" style="font-size: 10px; color: var(--pb-slate-500);">
                  <input type="checkbox" [(ngModel)]="style.textAltRows" style="accent-color: #10B981; width: 14px; height: 14px;" />
                  Alternative Rows
                </label>
              </div>

              <!-- Table Border -->
              <div class="p-3 pb-rounded-lg pb-border">
                <div class="d-flex align-items-center justify-content-between mb-2">
                  <span class="fw-semibold" style="font-size: 10px; color: var(--pb-slate-600);">Table Border</span>
                  <button class="bg-transparent border-0 pb-cursor-pointer" style="color: #F87171;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                  </button>
                </div>
                <div class="d-flex align-items-center gap-2 mb-2">
                  <input type="color" [(ngModel)]="style.borderColor" class="border-0 rounded pb-cursor-pointer" style="width: 28px; height: 24px;" />
                  <input [(ngModel)]="style.borderColor" class="pb-input flex-grow-1" style="font-family: monospace; font-size: 10px;" />
                </div>
                <div class="d-flex align-items-center gap-2 mb-2">
                  <select [(ngModel)]="style.borderStyle" class="pb-input flex-grow-1" style="font-size: 10px;">
                    <option value="solid">Solid</option><option value="dashed">Dashed</option><option value="dotted">Dotted</option>
                  </select>
                  <input type="number" [(ngModel)]="style.borderWidth" min="0" max="5" class="pb-input" style="width: 48px; font-size: 10px;" />
                  <span style="font-size: 9px; color: var(--pb-slate-400);">px</span>
                </div>
              </div>

              <!-- Vertical Border -->
              <div class="p-3 pb-rounded-lg pb-border">
                <div class="d-flex align-items-center justify-content-between mb-2">
                  <span class="fw-semibold" style="font-size: 10px; color: var(--pb-slate-600);">Vertical Border</span>
                  <button class="bg-transparent border-0 pb-cursor-pointer" style="color: #F87171;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                  </button>
                </div>
                <div class="d-flex align-items-center gap-2 mb-2">
                  <input type="color" [(ngModel)]="style.vBorderColor" class="border-0 rounded pb-cursor-pointer" style="width: 28px; height: 24px;" />
                  <input [(ngModel)]="style.vBorderColor" class="pb-input flex-grow-1" style="font-family: monospace; font-size: 10px;" />
                </div>
                <div class="d-flex align-items-center gap-2">
                  <select [(ngModel)]="style.vBorderStyle" class="pb-input flex-grow-1" style="font-size: 10px;">
                    <option value="solid">Solid</option><option value="dashed">Dashed</option><option value="dotted">Dotted</option>
                  </select>
                  <input type="number" [(ngModel)]="style.vBorderWidth" min="0" max="5" class="pb-input" style="width: 48px; font-size: 10px;" />
                  <span style="font-size: 9px; color: var(--pb-slate-400);">px</span>
                </div>
              </div>

              <!-- Horizontal Border -->
              <div class="p-3 pb-rounded-lg pb-border">
                <div class="d-flex align-items-center justify-content-between mb-2">
                  <span class="fw-semibold" style="font-size: 10px; color: var(--pb-slate-600);">Horizontal Border</span>
                  <button class="bg-transparent border-0 pb-cursor-pointer" style="color: #F87171;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                  </button>
                </div>
                <div class="d-flex align-items-center gap-2 mb-2">
                  <input type="color" [(ngModel)]="style.hBorderColor" class="border-0 rounded pb-cursor-pointer" style="width: 28px; height: 24px;" />
                  <input [(ngModel)]="style.hBorderColor" class="pb-input flex-grow-1" style="font-family: monospace; font-size: 10px;" />
                </div>
                <div class="d-flex align-items-center gap-2">
                  <select [(ngModel)]="style.hBorderStyle" class="pb-input flex-grow-1" style="font-size: 10px;">
                    <option value="solid">Solid</option><option value="dashed">Dashed</option><option value="dotted">Dotted</option>
                  </select>
                  <input type="number" [(ngModel)]="style.hBorderWidth" min="0" max="5" class="pb-input" style="width: 48px; font-size: 10px;" />
                  <span style="font-size: 9px; color: var(--pb-slate-400);">px</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Dimensions -->
          <div class="mb-3" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px;">
            <div class="d-flex align-items-center gap-2">
              <span class="fw-medium" style="font-size: 11px; color: var(--pb-slate-500);">Width :</span>
              <span class="fw-bold" style="font-size: 11px;">{{ dimensions.width }}px</span>
            </div>
            <div class="d-flex align-items-center gap-2">
              <span class="fw-medium" style="font-size: 11px; color: var(--pb-slate-500);">Height :</span>
              <span class="fw-bold" style="font-size: 11px;">{{ dimensions.height }}px</span>
            </div>
            <div class="d-flex align-items-center gap-2">
              <span class="fw-medium" style="font-size: 11px; color: var(--pb-slate-500);">Column :</span>
              <input type="number" [(ngModel)]="dimensions.columns" min="1" max="20" class="pb-input fw-bold" style="width: 48px; font-size: 11px;" />
            </div>
            <div class="d-flex align-items-center gap-2">
              <span class="fw-medium" style="font-size: 11px; color: var(--pb-slate-500);">Row :</span>
              <input type="number" [(ngModel)]="dimensions.rows" min="1" max="50" class="pb-input fw-bold" style="width: 48px; font-size: 11px;" />
            </div>
          </div>

          <!-- Rows Section -->
          <div class="mb-3">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <div class="d-flex align-items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/></svg>
                <span class="fw-bold" style="font-size: 11px; color: var(--pb-slate-700);">Rows</span>
              </div>
              <button (click)="addRow()" class="d-flex align-items-center gap-1 px-3 py-1 border-0 text-white fw-semibold pb-cursor-pointer" style="border-radius: 8px; background: #10B981; font-size: 10px;">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Add
              </button>
            </div>

            <div>
              @for (row of rows; let i = $index; track i) {
                <div class="d-flex align-items-center gap-2 px-2 mb-1" style="padding-top: 6px; padding-bottom: 6px; border-radius: 8px; background: var(--pb-slate-50); border: 1px solid var(--pb-slate-100);">
                  <span style="color: var(--pb-slate-300); cursor: grab;">&#x2630;</span>
                  <input type="color" [(ngModel)]="row.color" class="border-0 rounded pb-cursor-pointer" style="width: 20px; height: 20px;" />
                  <span class="fw-bold" style="font-size: 11px; color: var(--pb-slate-600); width: 20px;">{{ row.index }}</span>
                  <select [(ngModel)]="row.parent" class="pb-input flex-grow-1" style="font-size: 10px;">
                    <option value="Parent">Parent</option><option value="Child">Child</option>
                  </select>
                  <select [(ngModel)]="row.dataset" class="pb-input flex-grow-1" style="font-size: 10px;">
                    <option value="Dataset">Dataset</option><option value="Custom">Custom</option>
                  </select>
                  <select [(ngModel)]="row.groupBy" class="pb-input flex-grow-1" style="font-size: 10px;">
                    <option value="Group by">Group by</option><option value="Category">Category</option><option value="Type">Type</option>
                  </select>
                  <label class="d-flex align-items-center gap-1 text-nowrap pb-cursor-pointer" style="font-size: 10px; color: var(--pb-slate-500);">
                    <span style="color: #FB923C;">&#x25CF;</span> Merge
                    <input type="checkbox" [(ngModel)]="row.merge" style="width: 12px; height: 12px;" />
                  </label>
                  <button (click)="removeRow(i)" class="bg-transparent border-0 pb-cursor-pointer flex-shrink-0" style="color: #F87171;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                  </button>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="d-flex align-items-center justify-content-between px-4 py-3 border-top flex-shrink-0" style="border-color: var(--pb-slate-200);">
          <div class="d-flex gap-2">
            <button class="d-flex align-items-center justify-content-center pb-cursor-pointer" style="width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--pb-slate-200); background: #fff; color: var(--pb-slate-500);">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
            </button>
            <button class="d-flex align-items-center justify-content-center pb-cursor-pointer" style="width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--pb-slate-200); background: #fff; color: var(--pb-slate-500);">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>
            </button>
          </div>
          <div class="d-flex gap-2">
            <button (click)="close.emit()" class="d-flex align-items-center justify-content-center border-0 pb-cursor-pointer" style="width: 32px; height: 32px; border-radius: 50%; background: #FEE2E2; color: #EF4444;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
            </button>
            <button (click)="save()" class="pb-btn-primary">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              Save Table
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class TableSettingsModalComponent implements OnInit {
  @Input() elementId!: number;
  close = output<void>();

  private state = inject(CanvasStateService);
  private toast = inject(ToastService);

  tableType = '';
  style = {
    headerColor: '#3263CB',
    textColor: '#FFFFFF',
    borderColor: '#2ACA94',
    headerAltRows: true,
    textAltRows: true,
    borderStyle: 'solid',
    borderWidth: 1,
    vBorderColor: '#E2E8F0',
    vBorderStyle: 'solid',
    vBorderWidth: 1,
    hBorderColor: '#E2E8F0',
    hBorderStyle: 'solid',
    hBorderWidth: 1,
  };
  dimensions = { width: 500, height: 500, columns: 3, rows: 15 };
  rows: RowConfig[] = [];

  ngOnInit(): void {
    const el = this.state.elements().find(e => e.id === this.elementId);
    if (el?.tableData) {
      this.dimensions.columns = el.tableData.headers.length;
      this.dimensions.rows = el.tableData.rows.length;
      this.dimensions.width = Math.round(el.w);
      this.dimensions.height = Math.round(el.h);
    }
    this.buildRows();
  }

  private buildRows(): void {
    this.rows = Array.from({ length: this.dimensions.rows }, (_, i) => ({
      index: i + 1,
      color: i === 0 ? '#3263CB' : '#FFFFFF',
      parent: 'Parent',
      dataset: 'Dataset',
      groupBy: 'Group by',
      merge: false,
    }));
  }

  addRow(): void {
    this.rows.push({
      index: this.rows.length + 1,
      color: '#FFFFFF',
      parent: 'Parent',
      dataset: 'Dataset',
      groupBy: 'Group by',
      merge: false,
    });
    this.dimensions.rows = this.rows.length;
  }

  removeRow(i: number): void {
    if (this.rows.length <= 1) return;
    this.rows.splice(i, 1);
    this.rows.forEach((r, idx) => r.index = idx + 1);
    this.dimensions.rows = this.rows.length;
  }

  save(): void {
    const el = this.state.elements().find(e => e.id === this.elementId);
    if (!el) return;

    const headers = Array.from({ length: this.dimensions.columns }, (_, i) =>
      el.tableData?.headers?.[i] || `Header ${i + 1}`
    );
    const rowData = Array.from({ length: this.dimensions.rows }, (_, ri) =>
      Array.from({ length: this.dimensions.columns }, (_, ci) =>
        el.tableData?.rows?.[ri]?.[ci] || ''
      )
    );

    this.state.updateElement(this.elementId, {
      tableData: { headers, rows: rowData },
      w: this.dimensions.width,
      h: this.dimensions.height,
    });
    this.toast.show('Table settings saved!');
    this.close.emit();
  }
}
