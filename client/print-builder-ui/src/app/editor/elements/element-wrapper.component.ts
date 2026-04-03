import { Component, Input, inject, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CanvasStateService } from '../../core/services/canvas-state.service';
import { TemplateElement } from '../../core/models/element.model';

@Component({
  selector: 'app-element-wrapper',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div
      class="position-absolute"
      [style.left.px]="element.x * zoom"
      [style.top.px]="element.y * zoom"
      [style.width.px]="element.w * zoom"
      [style.height.px]="element.h * zoom"
      [style.opacity]="element.opacity"
      [style.transform]="'rotate(' + element.rotation + 'deg)'"
      [style.cursor]="element.locked ? 'not-allowed' : 'move'"
      [style.outline]="selected ? '2px solid #2563EB' : 'none'"
      [style.outline-offset.px]="2"
      [style.z-index]="selected ? 10 : 1"
      [style.display]="element.visible ? 'block' : 'none'"
      (mousedown)="onMouseDown($event)"
      (dblclick)="onDblClick()">

      <!-- Element content by type -->
      @switch (element.type) {
        @case ('text') {
          @if (state.editingElementId() === element.id) {
            <textarea
              [value]="element.text"
              (input)="onTextInput($event)"
              (blur)="onTextBlur()"
              autofocus
              class="w-100 h-100 p-1"
              style="resize: none; outline: none; box-sizing: border-box; border: 1px solid #2563EB; background: rgba(37,99,235,0.05);"
              [style.color]="element.color"
              [style.font-family]="element.fontFamily"
              [style.font-size.px]="element.fontSize * zoom"
              [style.font-weight]="getFontWeight()"
              [style.font-style]="element.italic ? 'italic' : 'normal'"
              [style.text-align]="element.align"
              [style.line-height]="1.4"
            ></textarea>
          } @else {
            <div class="w-100 h-100 p-1 overflow-hidden" style="word-break: break-word;"
              [style.color]="element.color"
              [style.font-family]="element.fontFamily"
              [style.font-size.px]="element.fontSize * zoom"
              [style.font-weight]="getFontWeight()"
              [style.font-style]="element.italic ? 'italic' : 'normal'"
              [style.text-decoration]="getTextDecoration()"
              [style.text-align]="element.align"
              [style.line-height]="element.lineHeight === 'auto' ? 1.4 : element.lineHeight"
              [style.letter-spacing.px]="element.letterSpacing || 0"
              [style.text-transform]="element.textTransform || 'none'"
              [style.background]="element.bgColor !== 'transparent' ? element.bgColor : 'transparent'"
              [style.border-radius.px]="element.borderRadius">
              {{ element.text }}
            </div>
          }
        }
        @case ('image') {
          <div class="w-100 h-100 d-flex align-items-center justify-content-center rounded"
            style="background: linear-gradient(135deg, #F1F5F9, #E2E8F0); border: 1.5px dashed var(--pb-slate-400);">
            <div class="text-center" style="color: var(--pb-slate-400);">
              <div [style.font-size.px]="24 * zoom">&#x1F5BC;</div>
              <div [style.font-size.px]="Math.max(9 * zoom, 8)" style="margin-top: 2px;">Drop Image</div>
            </div>
          </div>
        }
        @case ('qr') {
          <div class="w-100 h-100 bg-white rounded" style="border: 2px solid var(--pb-slate-800); display: grid; grid-template-columns: repeat(9, 1fr); gap: 1px;"
            [style.padding.px]="6 * zoom">
            @for (cell of qrCells; let idx = $index; track idx) {
              <div [style.background]="qrFilled.includes(idx) ? '#1e293b' : '#fff'"></div>
            }
          </div>
        }
        @case ('barcode') {
          <div class="w-100 h-100 bg-white d-flex align-items-center justify-content-center" style="border: 1px solid var(--pb-slate-200);"
            [style.gap.px]="1 * zoom" [style.padding]="(4*zoom)+'px '+(8*zoom)+'px'">
            @for (b of barWidths; let idx = $index; track idx) {
              <div [style.width.px]="b * zoom" style="height: 80%;" [style.background]="idx % 2 === 0 ? '#1e293b' : 'transparent'"></div>
            }
          </div>
        }
        @case ('table') {
          <div class="w-100 h-100" style="overflow: visible;">
            <table class="w-100 h-100" style="border-collapse: collapse; table-layout: fixed;">
              <thead>
                <tr>
                  @for (h of element.tableData?.headers || []; let ci = $index; track ci) {
                    <th style="background: #2563EB; color: #fff; border: 1px solid #1D4ED8; text-align: left; font-weight: 600;"
                      [style.padding]="(3*zoom)+'px '+(6*zoom)+'px'" [style.font-size.px]="11 * zoom">
                      @if (selected) {
                        <input [value]="h" (input)="onHeaderInput($event, ci)" (blur)="state.pushHistory()"
                          style="background: transparent; border: none; color: #fff; width: 100%; outline: none; font-weight: 600;" [style.font-size.px]="11*zoom" />
                      } @else { {{ h }} }
                    </th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (row of element.tableData?.rows || []; let ri = $index; track ri) {
                  <tr>
                    @for (cell of row; let ci = $index; track ci) {
                      <td style="border: 1px solid var(--pb-slate-200); background: #fff;"
                        [style.padding]="(3*zoom)+'px '+(6*zoom)+'px'" [style.font-size.px]="10*zoom">
                        @if (selected) {
                          <input [value]="cell" (input)="onCellInput($event, ri, ci)" (blur)="state.pushHistory()"
                            style="background: transparent; border: none; color: var(--pb-slate-800); width: 100%; outline: none;" [style.font-size.px]="10*zoom" />
                        } @else { {{ cell }} }
                      </td>
                    }
                  </tr>
                }
              </tbody>
            </table>
            @if (selected) {
              <button (click)="onAddRow($event)" class="position-absolute border-0 rounded text-white pb-cursor-pointer" style="bottom: -14px; left: 50%; transform: translateX(-50%); background: #2563EB; font-size: 9px; padding: 0 6px; z-index: 101;">+ Row</button>
              <button (click)="onAddCol($event)" class="position-absolute border-0 rounded text-white pb-cursor-pointer" style="top: 50%; right: -28px; transform: translateY(-50%); background: #2563EB; font-size: 9px; padding: 0 6px; z-index: 101; writing-mode: vertical-lr;">+ Col</button>
            }
          </div>
        }
        @case ('totals') {
          <div class="w-100 h-100" style="overflow: visible;">
            <table class="w-100 h-100" style="border-collapse: collapse; table-layout: fixed;">
              <thead>
                <tr>
                  @for (h of element.tableData?.headers || []; let ci = $index; track ci) {
                    <th style="background: #2563EB; color: #fff; border: 1px solid #1D4ED8; text-align: left; font-weight: 600;"
                      [style.padding]="(3*zoom)+'px '+(6*zoom)+'px'" [style.font-size.px]="11*zoom">
                      @if (selected) {
                        <input [value]="h" (input)="onHeaderInput($event, ci)" (blur)="state.pushHistory()"
                          style="background: transparent; border: none; color: #fff; width: 100%; outline: none; font-weight: 600;" [style.font-size.px]="11*zoom" />
                      } @else { {{ h }} }
                    </th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (row of element.tableData?.rows || []; let ri = $index; track ri) {
                  <tr>
                    @for (cell of row; let ci = $index; track ci) {
                      <td style="border: 1px solid var(--pb-slate-200);"
                        [style.padding]="(3*zoom)+'px '+(6*zoom)+'px'" [style.font-size.px]="10*zoom"
                        [style.background]="ri === (element.tableData?.rows?.length || 0) - 1 ? '#F8FAFC' : '#fff'"
                        [style.font-weight]="ri === (element.tableData?.rows?.length || 0) - 1 ? 700 : 400">
                        @if (selected) {
                          <input [value]="cell" (input)="onCellInput($event, ri, ci)" (blur)="state.pushHistory()"
                            style="background: transparent; border: none; color: var(--pb-slate-800); width: 100%; outline: none;" [style.font-size.px]="10*zoom" />
                        } @else { {{ cell }} }
                      </td>
                    }
                  </tr>
                }
                <!-- Total row -->
                <tr>
                  <td [attr.colspan]="(element.tableData?.headers?.length || 1) - 1"
                    style="border: 1px solid var(--pb-slate-200); text-align: right; background: #F0F9FF; font-weight: 700;"
                    [style.padding]="(3*zoom)+'px '+(6*zoom)+'px'" [style.font-size.px]="11*zoom">Total</td>
                  <td style="border: 1px solid #2563EB; background: #EFF6FF; color: #2563EB; font-weight: 700;"
                    [style.padding]="(3*zoom)+'px '+(6*zoom)+'px'" [style.font-size.px]="11*zoom">&#x20B9;0.00</td>
                </tr>
              </tbody>
            </table>
            @if (selected) {
              <button (click)="onAddRow($event)" class="position-absolute border-0 rounded text-white pb-cursor-pointer" style="bottom: -14px; left: 50%; transform: translateX(-50%); background: #2563EB; font-size: 9px; padding: 0 6px; z-index: 101;">+ Row</button>
              <button (click)="onAddCol($event)" class="position-absolute border-0 rounded text-white pb-cursor-pointer" style="top: 50%; right: -28px; transform: translateY(-50%); background: #2563EB; font-size: 9px; padding: 0 6px; z-index: 101; writing-mode: vertical-lr;">+ Col</button>
            }
          </div>
        }
        @case ('columns') {
          <div class="w-100 h-100 d-flex" [style.gap.px]="3 * zoom">
            @for (c of [1,2,3]; track c) {
              <div class="flex-grow-1 d-flex align-items-center justify-content-center rounded" style="background: var(--pb-slate-50); border: 1px dashed var(--pb-slate-300); color: var(--pb-slate-400);" [style.font-size.px]="10*zoom">Col {{ c }}</div>
            }
          </div>
        }
        @case ('header') {
          <div class="w-100 h-100 rounded d-flex align-items-center text-white" [style.padding]="'0 '+(12*zoom)+'px'"
            [style.font-size.px]="12*zoom" style="background:linear-gradient(90deg,#2563EB,#3B82F6);font-weight:700">
            Company Name
            <span class="ms-auto" [style.font-size.px]="9*zoom" style="opacity:0.8">GSTIN: XXXXX</span>
          </div>
        }
        @case ('footer') {
          <div class="w-100 h-100 rounded d-flex align-items-center justify-content-center" style="background: var(--pb-slate-50); border: 1px solid var(--pb-slate-200); color: var(--pb-slate-500);"
            [style.font-size.px]="9*zoom" [style.gap.px]="8*zoom">
            Terms &amp; Conditions | Authorized Signatory
          </div>
        }
        @case ('block') {
          <div class="w-100 h-100 d-flex align-items-center justify-content-center" style="background: var(--pb-slate-50); border: 1px solid var(--pb-slate-200); border-radius: 6px; color: var(--pb-slate-400);"
            [style.font-size.px]="11*zoom">Content Block</div>
        }
        @case ('icon') {
          <div class="w-100 h-100 d-flex align-items-center justify-content-center" [style.color]="element.color" [style.font-size.px]="30*zoom">&#9733;</div>
        }
        @case ('chart') {
          <div class="w-100 h-100 bg-white" style="border: 1px solid var(--pb-slate-200); border-radius: 6px;" [style.padding.px]="6*zoom">
            <div [style.font-size.px]="9*zoom" class="fw-bold" style="color: var(--pb-slate-600);" [style.margin-bottom.px]="3*zoom">Sales Chart</div>
            <div class="d-flex align-items-end" [style.gap.px]="3*zoom" [style.height]="'calc(100% - '+(14*zoom)+'px)'">
              @for (v of chartValues; track v) {
                <div class="flex-grow-1 rounded" [style.height.%]="v"
                  style="background: linear-gradient(to top, #2563EB, #60A5FA)" [style.border-radius.px]="2*zoom"></div>
              }
            </div>
          </div>
        }
        @case ('line') {
          <div class="w-100 rounded" [style.height.px]="Math.max(element.h * zoom, 2)" [style.background]="element.color"></div>
        }
        @case ('shape') {
          <div class="w-100 h-100" [style.background]="element.color" [style.border-radius.px]="element.borderRadius"></div>
        }
      }

      <!-- Resize handles -->
      @if (selected && !element.locked) {
        @for (h of handles; track h.pos) {
          <div class="position-absolute bg-white" style="width: 8px; height: 8px; border: 2px solid #2563EB; border-radius: 2px; z-index: 100;"
            [style.cursor]="h.cursor"
            [style.top]="h.top" [style.left]="h.left" [style.right]="h.right" [style.bottom]="h.bottom"
            (mousedown)="onResizeStart($event, h.pos)">
          </div>
        }
      }
    </div>
  `,
})
export class ElementWrapperComponent {
  @Input() element!: TemplateElement;
  @Input() selected = false;
  @Input() zoom = 1;
  @Input() paperWidth = 595;
  @Input() paperHeight = 842;
  @Input() snapGrid = true;

  state = inject(CanvasStateService);
  Math = Math;

  qrCells = Array.from({ length: 81 });
  qrFilled = [0,1,2,6,7,8,9,10,11,15,16,17,18,19,20,24,25,26,54,55,56,60,61,62,63,64,65,69,70,71,72,73,74,78,79,80,40,30,50,32,44,48];
  barWidths = [3,1,2,1,3,1,1,2,3,1,2,1,1,3,1,2,3,1,1,2,1,3,1,2];
  chartValues = [60,38,82,50,72,44,90];

  handles = [
    { pos: 'nw', top: '-4px', left: '-4px', right: 'auto', bottom: 'auto', cursor: 'nwse-resize' },
    { pos: 'n', top: '-4px', left: 'calc(50% - 4px)', right: 'auto', bottom: 'auto', cursor: 'ns-resize' },
    { pos: 'ne', top: '-4px', left: 'auto', right: '-4px', bottom: 'auto', cursor: 'nesw-resize' },
    { pos: 'e', top: 'calc(50% - 4px)', left: 'auto', right: '-4px', bottom: 'auto', cursor: 'ew-resize' },
    { pos: 'se', top: 'auto', left: 'auto', right: '-4px', bottom: '-4px', cursor: 'nwse-resize' },
    { pos: 's', top: 'auto', left: 'calc(50% - 4px)', right: 'auto', bottom: '-4px', cursor: 'ns-resize' },
    { pos: 'sw', top: 'auto', left: '-4px', right: 'auto', bottom: '-4px', cursor: 'nesw-resize' },
    { pos: 'w', top: 'calc(50% - 4px)', left: '-4px', right: 'auto', bottom: 'auto', cursor: 'ew-resize' },
  ];

  private dragState: { id: number; ox: number; oy: number } | null = null;
  private resizeState: { id: number; handle: string; startX: number; startY: number; origX: number; origY: number; origW: number; origH: number } | null = null;
  private boundMouseMove = this.handleMouseMove.bind(this);
  private boundMouseUp = this.handleMouseUp.bind(this);

  getFontWeight(): number {
    if (this.element.bold) return 700;
    const map: Record<string, number> = { 'Light': 300, 'Regular': 400, 'Medium': 500, 'Semi Bold': 600, 'Bold': 700, 'Extra Bold': 800 };
    return map[this.element.fontWeight] || 400;
  }

  getTextDecoration(): string {
    const parts: string[] = [];
    if (this.element.underline) parts.push('underline');
    if (this.element.strikethrough) parts.push('line-through');
    return parts.join(' ') || 'none';
  }

  onMouseDown(e: MouseEvent): void {
    e.stopPropagation();
    if (this.state.activeTool() !== 'cursor') return;
    this.state.selectElement(this.element.id);
    if (this.element.locked) return;

    const parentEl = (e.target as HTMLElement).closest('[data-paper]');
    if (!parentEl) return;
    const r = parentEl.getBoundingClientRect();

    this.dragState = {
      id: this.element.id,
      ox: e.clientX - r.left - this.element.x * this.zoom,
      oy: e.clientY - r.top - this.element.y * this.zoom,
    };
    document.addEventListener('mousemove', this.boundMouseMove);
    document.addEventListener('mouseup', this.boundMouseUp);
  }

  onResizeStart(e: MouseEvent, handle: string): void {
    e.stopPropagation();
    e.preventDefault();
    if (this.element.locked) return;

    this.resizeState = {
      id: this.element.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      origX: this.element.x,
      origY: this.element.y,
      origW: this.element.w,
      origH: this.element.h,
    };
    document.addEventListener('mousemove', this.boundMouseMove);
    document.addEventListener('mouseup', this.boundMouseUp);
  }

  private handleMouseMove(e: MouseEvent): void {
    if (this.dragState) {
      const parentEl = document.querySelector('[data-paper]');
      if (!parentEl) return;
      const r = parentEl.getBoundingClientRect();

      let nx = (e.clientX - r.left - this.dragState.ox) / this.zoom;
      let ny = (e.clientY - r.top - this.dragState.oy) / this.zoom;

      if (this.snapGrid) {
        nx = Math.round(nx / 10) * 10;
        ny = Math.round(ny / 10) * 10;
      }

      // Constrain within margins
      const ca = this.state.contentArea();
      nx = Math.max(ca.x, Math.min(ca.x + ca.w - this.element.w, nx));
      ny = Math.max(ca.y, Math.min(ca.y + ca.h - this.element.h, ny));

      this.state.updateElementSilent(this.dragState.id, { x: nx, y: ny });
    }

    if (this.resizeState) {
      const dx = (e.clientX - this.resizeState.startX) / this.zoom;
      const dy = (e.clientY - this.resizeState.startY) / this.zoom;
      const h = this.resizeState.handle;
      let { origX: x, origY: y, origW: w, origH: ht } = this.resizeState;

      if (h.includes('e')) w = Math.max(20, this.resizeState.origW + dx);
      if (h.includes('s')) ht = Math.max(10, this.resizeState.origH + dy);
      if (h.includes('w')) { w = Math.max(20, this.resizeState.origW - dx); x = this.resizeState.origX + dx; }
      if (h.includes('n')) { ht = Math.max(10, this.resizeState.origH - dy); y = this.resizeState.origY + dy; }

      // Constrain resize within margins
      const ca = this.state.contentArea();
      x = Math.max(ca.x, x);
      y = Math.max(ca.y, y);
      if (x + w > ca.x + ca.w) w = ca.x + ca.w - x;
      if (y + ht > ca.y + ca.h) ht = ca.y + ca.h - y;

      this.state.updateElementSilent(this.resizeState.id, { x, y, w, h: ht });
    }
  }

  private handleMouseUp(): void {
    if (this.dragState || this.resizeState) {
      this.state.pushHistory();
    }
    this.dragState = null;
    this.resizeState = null;
    document.removeEventListener('mousemove', this.boundMouseMove);
    document.removeEventListener('mouseup', this.boundMouseUp);
  }

  onDblClick(): void {
    if (this.element.type === 'text') {
      this.state.editingElementId.set(this.element.id);
    }
  }

  onTextInput(e: Event): void {
    const val = (e.target as HTMLTextAreaElement).value;
    this.state.updateElementSilent(this.element.id, { text: val });
  }

  onTextBlur(): void {
    this.state.pushHistory();
    this.state.editingElementId.set(null);
  }

  onHeaderInput(e: Event, ci: number): void {
    this.state.updateHeader(this.element.id, ci, (e.target as HTMLInputElement).value);
  }

  onCellInput(e: Event, ri: number, ci: number): void {
    this.state.updateCell(this.element.id, ri, ci, (e.target as HTMLInputElement).value);
  }

  onAddRow(e: MouseEvent): void {
    e.stopPropagation();
    this.state.addTableRow(this.element.id);
  }

  onAddCol(e: MouseEvent): void {
    e.stopPropagation();
    this.state.addTableCol(this.element.id);
  }
}
