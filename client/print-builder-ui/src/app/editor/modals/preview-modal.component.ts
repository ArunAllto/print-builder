import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CanvasStateService } from '../../core/services/canvas-state.service';
import { TemplateApiService } from '../../core/services/template-api.service';
import { ToastService } from '../../core/services/toast.service';
import { ElementWrapperComponent } from '../elements/element-wrapper.component';

@Component({
  selector: 'app-preview-modal',
  standalone: true,
  imports: [CommonModule, ElementWrapperComponent],
  template: `
    <div class="position-fixed pb-inset-0 d-flex flex-column align-items-center justify-content-center" style="z-index: 1000; background: rgba(15,23,42,0.5); backdrop-filter: blur(12px);">
      <div class="d-flex gap-2 mb-3">
        <button (click)="close.emit()" class="btn-o">&#x2190; Back</button>
        <button (click)="print.emit()" class="btn-p">&#x1F5A8; Print</button>
        <button (click)="exportPdf()" class="btn-o">&#x2B73; Export PDF</button>
      </div>
      <div class="position-relative bg-white overflow-hidden" style="border-radius: 6px;"
        [style.width.px]="state.paperWidth() * 0.65"
        [style.height.px]="state.paperHeight() * 0.65"
        style="box-shadow: 0 16px 48px rgba(0,0,0,0.12)">
        @for (el of state.elements(); track el.id) {
          <div class="position-absolute"
            [style.left.px]="el.x * 0.65"
            [style.top.px]="el.y * 0.65"
            [style.width.px]="el.w * 0.65"
            [style.height.px]="el.h * 0.65"
            [style.opacity]="el.opacity"
            [style.transform]="'rotate(' + el.rotation + 'deg)'"
            [style.display]="el.visible ? 'block' : 'none'">
            @switch (el.type) {
              @case ('text') {
                <div class="w-100 h-100 p-1 overflow-hidden" style="word-break: break-word;"
                  [style.color]="el.color" [style.font-family]="el.fontFamily"
                  [style.font-size.px]="el.fontSize * 0.65"
                  [style.font-weight]="el.bold ? 700 : 400"
                  [style.font-style]="el.italic ? 'italic' : 'normal'"
                  [style.text-align]="el.align"
                  [style.line-height]="1.4"
                  [style.background]="el.bgColor !== 'transparent' ? el.bgColor : 'transparent'"
                  [style.border-radius.px]="el.borderRadius">{{ el.text }}</div>
              }
              @case ('header') {
                <div class="w-100 h-100 rounded d-flex align-items-center text-white fw-bold"
                  [style.padding]="'0 8px'" [style.font-size.px]="12*0.65"
                  style="background:linear-gradient(90deg,#2563EB,#3B82F6)">Company Name</div>
              }
              @case ('footer') {
                <div class="w-100 h-100 rounded d-flex align-items-center justify-content-center" style="background: var(--pb-slate-50); border: 1px solid var(--pb-slate-200); color: var(--pb-slate-500);"
                  [style.font-size.px]="9*0.65">Terms &amp; Conditions | Authorized Signatory</div>
              }
              @case ('table') {
                <table class="w-100 h-100" style="border-collapse: collapse; table-layout: fixed;">
                  <thead><tr>
                    @for (h of el.tableData?.headers || []; track h) {
                      <th style="background: #2563EB; color: #fff; border: 1px solid #1D4ED8; text-align: left; font-weight: 600;" [style.font-size.px]="11*0.65" [style.padding]="'2px 4px'">{{ h }}</th>
                    }
                  </tr></thead>
                  <tbody>
                    @for (row of el.tableData?.rows || []; track row) {
                      <tr>@for (cell of row; track cell) { <td style="border: 1px solid var(--pb-slate-200); background: #fff;" [style.font-size.px]="10*0.65" [style.padding]="'2px 4px'">{{ cell }}</td> }</tr>
                    }
                  </tbody>
                </table>
              }
              @case ('chart') {
                <div class="w-100 h-100 bg-white p-1" style="border: 1px solid var(--pb-slate-200); border-radius: 6px;">
                  <div [style.font-size.px]="6" class="fw-bold" style="color: var(--pb-slate-600); margin-bottom: 2px;">Sales Chart</div>
                  <div class="d-flex align-items-end" style="gap: 1px; height: calc(100% - 10px);">
                    @for (v of [60,38,82,50,72,44,90]; track v) {
                      <div class="flex-grow-1" style="border-radius: 2px;" [style.height.%]="v" style="background:linear-gradient(to top,#2563EB,#60A5FA)"></div>
                    }
                  </div>
                </div>
              }
              @case ('line') {
                <div class="w-100 rounded" [style.height.px]="Math.max(el.h * 0.65, 2)" [style.background]="el.color"></div>
              }
              @case ('shape') {
                <div class="w-100 h-100" [style.background]="el.color" [style.border-radius.px]="el.borderRadius"></div>
              }
              @case ('icon') {
                <div class="w-100 h-100 d-flex align-items-center justify-content-center" [style.color]="el.color" [style.font-size.px]="30*0.65">&#9733;</div>
              }
              @case ('image') {
                <div class="w-100 h-100 d-flex align-items-center justify-content-center rounded" style="border: 1.5px dashed var(--pb-slate-400); background:linear-gradient(135deg,#F1F5F9,#E2E8F0)">
                  <span [style.font-size.px]="16*0.65">&#x1F5BC;</span>
                </div>
              }
              @case ('qr') {
                <div class="w-100 h-100 bg-white rounded p-1" style="border: 2px solid var(--pb-slate-800); display: grid; grid-template-columns: repeat(9, 1fr); gap: 1px;">
                  @for (_ of qrCells; let idx = $index; track idx) {
                    <div [style.background]="qrFilled.includes(idx) ? '#1e293b' : '#fff'"></div>
                  }
                </div>
              }
              @case ('barcode') {
                <div class="w-100 h-100 bg-white d-flex align-items-center justify-content-center px-2" style="border: 1px solid var(--pb-slate-200); gap: 1px;">
                  @for (b of barWidths; let idx = $index; track idx) {
                    <div [style.width.px]="b * 0.65" style="height:80%" [style.background]="idx % 2 === 0 ? '#1e293b' : 'transparent'"></div>
                  }
                </div>
              }
              @case ('block') {
                <div class="w-100 h-100 d-flex align-items-center justify-content-center" style="background: var(--pb-slate-50); border: 1px solid var(--pb-slate-200); border-radius: 6px; color: var(--pb-slate-400);" [style.font-size.px]="11*0.65">Content Block</div>
              }
              @case ('columns') {
                <div class="w-100 h-100 d-flex" style="gap: 2px;">
                  @for (c of [1,2,3]; track c) {
                    <div class="flex-grow-1 d-flex align-items-center justify-content-center rounded" style="background: var(--pb-slate-50); border: 1px dashed var(--pb-slate-300); color: var(--pb-slate-400);" [style.font-size.px]="10*0.65">Col {{ c }}</div>
                  }
                </div>
              }
              @default {
                <div class="w-100 h-100 rounded" style="background: var(--pb-slate-100);"></div>
              }
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .btn-o {
      display: flex; align-items: center; gap: 4px; padding: 6px 14px;
      border-radius: 8px; border: 1px solid var(--pb-slate-200); background: #fff;
      color: var(--pb-slate-600); font-weight: 600; font-size: 11px; cursor: pointer;
    }
    .btn-p {
      display: flex; align-items: center; gap: 4px; padding: 6px 14px;
      border-radius: 8px; border: none; background: linear-gradient(135deg, #2563EB, #60A5FA);
      color: #fff; font-weight: 700; font-size: 11px; cursor: pointer;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    }
  `]
})
export class PreviewModalComponent {
  state = inject(CanvasStateService);
  private api = inject(TemplateApiService);
  private toast = inject(ToastService);

  close = output<void>();
  print = output<void>();

  Math = Math;
  qrCells = Array.from({ length: 81 });
  qrFilled = [0,1,2,6,7,8,9,10,11,15,16,17,18,19,20,24,25,26,54,55,56,60,61,62,63,64,65,69,70,71,72,73,74,78,79,80,40,30,50,32,44,48];
  barWidths = [3,1,2,1,3,1,1,2,3,1,2,1,1,3,1,2,3,1,1,2,1,3,1,2];

  exportPdf(): void {
    const ps = this.state.pageSettings();
    this.api.exportPdf({
      data: this.state.getTemplateData(),
      paperSize: ps.paperSize,
      orientation: ps.orientation,
    }).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'template-export.pdf';
        a.click();
        URL.revokeObjectURL(url);
        this.toast.show('PDF exported!');
      },
      error: () => this.toast.show('PDF export failed'),
    });
  }
}
