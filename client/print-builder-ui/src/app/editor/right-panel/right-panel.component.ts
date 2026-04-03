import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CanvasStateService } from '../../core/services/canvas-state.service';
import { FONTS, FONT_SIZES, FONT_WEIGHTS, COLOR_SWATCHES } from '../../core/models/template.model';

@Component({
  selector: 'app-right-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  host: { style: 'display: contents;' },
  template: `
    <div class="bg-white d-flex flex-column flex-shrink-0" style="width: 260px; border-left: 1px solid var(--pb-slate-200); overflow-x: hidden; overflow-y: hidden;">
      <!-- Tabs -->
      <div class="d-flex border-bottom" style="border-color: var(--pb-slate-200);">
        <button (click)="state.rightPanelTab.set('props')"
          class="flex-grow-1 py-2 fw-semibold border-0 pb-cursor-pointer"
          [style.background]="state.rightPanelTab() === 'props' ? '#fff' : 'var(--pb-slate-50)'"
          [style.color]="state.rightPanelTab() === 'props' ? '#2563EB' : 'var(--pb-slate-400)'"
          [style.border-bottom]="state.rightPanelTab() === 'props' ? '2px solid #2563EB' : '2px solid transparent'"
          style="font-size: 10px;">
          Properties
        </button>
        <button (click)="state.rightPanelTab.set('layers')"
          class="flex-grow-1 py-2 fw-semibold border-0 pb-cursor-pointer"
          [style.background]="state.rightPanelTab() === 'layers' ? '#fff' : 'var(--pb-slate-50)'"
          [style.color]="state.rightPanelTab() === 'layers' ? '#2563EB' : 'var(--pb-slate-400)'"
          [style.border-bottom]="state.rightPanelTab() === 'layers' ? '2px solid #2563EB' : '2px solid transparent'"
          style="font-size: 10px;">
          Layers
        </button>
      </div>

      <div class="flex-grow-1" style="overflow-x: hidden; overflow-y: auto;">
        @if (state.rightPanelTab() === 'layers') {
          <!-- Layers Tab -->
          <div class="p-2">
            <div class="fw-bold text-uppercase mb-1" style="font-size: 9px; color: var(--pb-slate-400); letter-spacing: 0.5px;">Layers ({{ state.elements().length }})</div>
            @if (state.elements().length === 0) {
              <div class="text-center py-3" style="color: var(--pb-slate-300); font-size: 10px;">No layers</div>
            }
            @for (el of reversedElements(); track el.id) {
              <div (click)="state.selectElement(el.id)"
                class="d-flex align-items-center gap-1 py-1 px-2 rounded pb-cursor-pointer" style="margin-bottom: 1px; font-size: 10px;"
                [style.background]="el.id === state.selectedElementId() ? '#EEF2FF' : 'transparent'">
                <div class="rounded flex-shrink-0" style="width: 6px; height: 6px;" [style.background]="el.type === 'text' ? '#64748B' : el.color"></div>
                <span class="flex-grow-1 text-truncate" style="color: var(--pb-slate-600);">
                  {{ el.type === 'text' ? el.text.slice(0, 16) : el.type + ' #' + el.id }}
                </span>
                <button (click)="toggleVisibility($event, el)" class="border-0 bg-transparent pb-cursor-pointer p-0" style="width: 16px; height: 16px;" [style.opacity]="el.visible ? 0.5 : 0.2">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
                <button (click)="toggleLock($event, el)" class="border-0 bg-transparent pb-cursor-pointer p-0" style="width: 16px; height: 16px;" [style.color]="el.locked ? '#2563EB' : '#CBD5E1'">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    @if (el.locked) {
                      <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
                    } @else {
                      <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 019.9-1"/>
                    }
                  </svg>
                </button>
              </div>
            }
          </div>
        } @else if (state.selectedElement()) {
          <!-- Properties Tab - Element selected -->
          <!-- Header -->
          <div class="p-2 px-3 border-bottom" style="border-color: var(--pb-slate-50);">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="fw-bold pb-text-xs text-capitalize">{{ sel.type === 'text' ? 'Default Text' : sel.type }}</div>
                <div style="font-size: 9px; color: var(--pb-slate-400); margin-top: 2px;">Tabular Report | Draft</div>
              </div>
              <div class="d-flex" style="gap: 2px;">
                <button (click)="state.duplicateElement(sel.id)" class="tb-btn" title="Duplicate (Ctrl+D)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                </button>
                <button (click)="state.removeElement(sel.id)" class="tb-btn" style="color: #EF4444;" title="Delete">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                </button>
              </div>
            </div>
            <span class="d-inline-block mt-1 rounded fw-bold" style="font-size: 8px; padding: 2px 8px; background: #DCFCE7; color: #16A34A;">Template</span>
          </div>

          <!-- Typography (text elements) -->
          @if (sel.type === 'text') {
            <div class="p-2 px-3 border-bottom" style="border-color: var(--pb-slate-100);">
              <div class="d-flex align-items-center gap-2 mb-2">
                <div class="d-flex align-items-center justify-content-center rounded" style="width: 20px; height: 20px; background: #F3E8FF;">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" stroke-width="2.5" stroke-linecap="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>
                </div>
                <span class="fw-bold text-uppercase" style="font-size: 10px; color: var(--pb-slate-500); letter-spacing: 0.5px;">Typography</span>
              </div>

              <!-- Font Family -->
              <select [ngModel]="sel.fontFamily" (ngModelChange)="upd({fontFamily: $event})" class="inp w-100 mb-1" style="font-size: 10px;">
                @for (f of fonts; track f) { <option [value]="f">{{ f }}</option> }
              </select>

              <!-- Weight + Size -->
              <div class="d-flex gap-2 mb-1">
                <select [ngModel]="sel.fontWeight" (ngModelChange)="upd({fontWeight: $event})" class="inp flex-grow-1" style="font-size: 10px;">
                  @for (w of weights; track w) { <option [value]="w">{{ w }}</option> }
                </select>
                <select [ngModel]="sel.fontSize" (ngModelChange)="upd({fontSize: +$event})" class="inp" style="width: 58px; font-size: 10px;">
                  @for (s of sizes; track s) { <option [value]="s">{{ s }}px</option> }
                </select>
              </div>

              <!-- Line Height + Letter Spacing -->
              <div class="d-flex gap-2 mb-2">
                <div class="inp flex-grow-1 d-flex align-items-center gap-1 px-2" style="font-size: 10px;">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><polyline points="2 9 4 6 6 9"/><polyline points="2 15 4 18 6 15"/></svg>
                  <select [ngModel]="sel.lineHeight" (ngModelChange)="upd({lineHeight: $event})" class="bg-transparent border-0 flex-grow-1 p-0 pb-cursor-pointer" style="outline: none; font-size: 10px; color: var(--pb-slate-700);">
                    <option value="auto">Auto</option>
                    <option value="1">1.0</option><option value="1.2">1.2</option><option value="1.4">1.4</option>
                    <option value="1.6">1.6</option><option value="1.8">1.8</option><option value="2">2.0</option>
                  </select>
                </div>
                <div class="inp d-flex align-items-center gap-1 px-2" style="width: 70px; font-size: 10px;">
                  <span class="fw-bold" style="color: var(--pb-slate-400); font-size: 10px;">|A|</span>
                  <input type="number" [ngModel]="sel.letterSpacing" (ngModelChange)="upd({letterSpacing: +$event})" class="bg-transparent border-0 w-100 p-0" style="outline: none; font-size: 10px; color: var(--pb-slate-700);" />
                  <span style="font-size: 9px; color: var(--pb-slate-400);">%</span>
                </div>
              </div>

              <!-- Alignment -->
              <div class="d-flex align-items-center gap-3 mb-2">
                <span class="fw-semibold flex-shrink-0" style="font-size: 10px; color: var(--pb-slate-500); width: 64px;">Alignment</span>
                <div class="d-flex gap-2">
                  <button (click)="upd({align: 'left'})" class="pb-typo-btn" [class.active]="sel.align === 'left'">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="17" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="3" y2="18"/></svg>
                  </button>
                  <button (click)="upd({align: 'center'})" class="pb-typo-btn" [class.active]="sel.align === 'center'">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="10" x2="6" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="18" y1="14" x2="6" y2="14"/><line x1="21" y1="18" x2="3" y2="18"/></svg>
                  </button>
                  <button (click)="upd({align: 'right'})" class="pb-typo-btn" [class.active]="sel.align === 'right'">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="21" y1="10" x2="7" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="7" y2="14"/><line x1="21" y1="18" x2="3" y2="18"/></svg>
                  </button>
                  <button (click)="upd({align: 'justify'})" class="pb-typo-btn" [class.active]="sel.align === 'justify'">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="21" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="3" y2="18"/></svg>
                  </button>
                </div>
              </div>

              <!-- Decoration (B I U S) -->
              <div class="d-flex align-items-center gap-3 mb-2">
                <span class="fw-semibold flex-shrink-0" style="font-size: 10px; color: var(--pb-slate-500); width: 64px;">Decoration</span>
                <div class="d-flex gap-2">
                  <button (click)="upd({bold: !sel.bold})" class="d-flex align-items-center justify-content-center pb-cursor-pointer pb-transition" style="width: 32px; height: 32px; border-radius: 8px; border: 2px solid; font-size: 13px; font-weight: 800;"
                    [style.background]="sel.bold ? '#EFF6FF' : '#fff'"
                    [style.border-color]="sel.bold ? '#93C5FD' : '#E2E8F0'"
                    [style.color]="sel.bold ? '#2563EB' : '#94A3B8'">B</button>
                  <button (click)="upd({italic: !sel.italic})" class="d-flex align-items-center justify-content-center pb-cursor-pointer pb-transition" style="width: 32px; height: 32px; border-radius: 8px; border: 2px solid; font-size: 13px; font-weight: 700; font-style: italic;"
                    [style.background]="sel.italic ? '#F5F3FF' : '#fff'"
                    [style.border-color]="sel.italic ? '#C4B5FD' : '#E2E8F0'"
                    [style.color]="sel.italic ? '#7C3AED' : '#94A3B8'">I</button>
                  <button (click)="upd({underline: !sel.underline})" class="d-flex align-items-center justify-content-center pb-cursor-pointer pb-transition" style="width: 32px; height: 32px; border-radius: 8px; border: 2px solid; font-size: 13px; font-weight: 600; text-decoration: underline;"
                    [style.background]="sel.underline ? '#F8FAFC' : '#fff'"
                    [style.border-color]="sel.underline ? '#CBD5E1' : '#E2E8F0'"
                    [style.color]="sel.underline ? '#475569' : '#94A3B8'">U</button>
                  <button (click)="upd({strikethrough: !sel.strikethrough})" class="d-flex align-items-center justify-content-center pb-cursor-pointer pb-transition" style="width: 32px; height: 32px; border-radius: 8px; border: 2px solid; font-size: 13px; font-weight: 600; text-decoration: line-through;"
                    [style.background]="sel.strikethrough ? '#F8FAFC' : '#fff'"
                    [style.border-color]="sel.strikethrough ? '#CBD5E1' : '#E2E8F0'"
                    [style.color]="sel.strikethrough ? '#475569' : '#94A3B8'">S</button>
                </div>
              </div>

              <!-- Colors (Fill + Text) -->
              <div class="d-flex align-items-center gap-3 mb-2">
                <span class="fw-semibold flex-shrink-0" style="font-size: 10px; color: var(--pb-slate-500); width: 64px;">Colors</span>
                <div class="d-flex gap-2">
                  <label class="d-flex align-items-center justify-content-center position-relative pb-cursor-pointer pb-transition" style="width: 32px; height: 32px; border-radius: 8px; border: 2px solid var(--pb-slate-200);">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round">
                      <path d="M19 11H5a4 4 0 00-4 4v0a4 4 0 004 4h14a4 4 0 004-4v0a4 4 0 00-4-4z" [attr.fill]="sel.bgColor !== 'transparent' ? sel.bgColor : '#E2E8F0'" stroke="#94A3B8"/>
                      <path d="M12 2L8 11h8L12 2z" fill="#94A3B8"/>
                    </svg>
                    <input type="color" [value]="sel.bgColor !== 'transparent' ? sel.bgColor : '#ffffff'" (input)="upd({bgColor: getValue($event)})" class="position-absolute pb-inset-0 opacity-0 pb-cursor-pointer" />
                  </label>
                  <label class="d-flex align-items-center justify-content-center position-relative pb-cursor-pointer pb-transition" style="width: 32px; height: 32px; border-radius: 8px; border: 2px solid var(--pb-slate-200);">
                    <div class="d-flex flex-column align-items-center">
                      <span style="font-weight: 800; font-size: 12px; line-height: 1;" [style.color]="sel.color">A</span>
                      <div class="rounded mt-0" style="width: 16px; height: 4px; margin-top: 1px;" [style.background]="sel.color"></div>
                    </div>
                    <input type="color" [value]="sel.color" (input)="upd({color: getValue($event)})" class="position-absolute pb-inset-0 opacity-0 pb-cursor-pointer" />
                  </label>
                </div>
              </div>

              <!-- Case -->
              <div class="d-flex align-items-center gap-3">
                <span class="fw-semibold flex-shrink-0" style="font-size: 10px; color: var(--pb-slate-500); width: 64px;">Case</span>
                <div class="d-flex gap-2">
                  <button (click)="upd({textTransform: 'none'})" class="pb-typo-btn fw-bold" [class.active]="sel.textTransform === 'none'" style="font-size: 11px;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  </button>
                  <button (click)="upd({textTransform: 'capitalize'})" class="pb-typo-btn fw-semibold" [class.active]="sel.textTransform === 'capitalize'" style="font-size: 11px;">Aa</button>
                  <button (click)="upd({textTransform: 'lowercase'})" class="pb-typo-btn fw-semibold" [class.active]="sel.textTransform === 'lowercase'" style="font-size: 11px;">ab</button>
                  <button (click)="upd({textTransform: 'uppercase'})" class="pb-typo-btn fw-bold" [class.active]="sel.textTransform === 'uppercase'" style="font-size: 11px;">AA</button>
                  <button class="pb-typo-btn fw-bold" style="font-size: 10px; font-variant: small-caps;">AA</button>
                </div>
              </div>
            </div>
          }

          <!-- QR settings -->
          @if (sel.type === 'qr') {
            <div class="p-2 px-3 border-bottom" style="border-color: var(--pb-slate-50);">
              <div class="fw-bold text-uppercase mb-1" style="font-size: 10px; color: var(--pb-slate-500); letter-spacing: 0.5px;">QR Code</div>
              <button (click)="openQrSettings.emit(sel.id)" class="w-100 d-flex align-items-center justify-content-center gap-2 text-white fw-semibold border-0 pb-cursor-pointer shadow-sm" style="padding: 6px 12px; border-radius: 8px; background: linear-gradient(135deg, #059669, #34D399); font-size: 10px;">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4"/></svg>
                QR Code Settings
              </button>
            </div>
          }

          <!-- Table settings -->
          @if (sel.type === 'table' || sel.type === 'totals') {
            <div class="p-2 px-3 border-bottom" style="border-color: var(--pb-slate-50);">
              <div class="fw-bold text-uppercase mb-1" style="font-size: 10px; color: var(--pb-slate-500); letter-spacing: 0.5px;">Table Settings</div>
              <div class="mb-1" style="font-size: 10px; color: var(--pb-slate-500);">Rows: {{ sel.tableData?.rows?.length || 0 }} | Cols: {{ sel.tableData?.headers?.length || 0 }}</div>
              <div class="d-flex gap-1 mb-1">
                <button (click)="state.addTableRow(sel.id)" class="btn-outline flex-grow-1 justify-content-center" style="font-size: 10px; padding: 4px 8px;">+ Row</button>
                <button (click)="state.addTableCol(sel.id)" class="btn-outline flex-grow-1 justify-content-center" style="font-size: 10px; padding: 4px 8px;">+ Col</button>
              </div>
              <button (click)="openTableSettings.emit(sel.id)" class="w-100 d-flex align-items-center justify-content-center gap-2 text-white fw-semibold border-0 pb-cursor-pointer shadow-sm" style="padding: 6px 12px; border-radius: 8px; background: linear-gradient(135deg, #2563EB, #60A5FA); font-size: 10px;">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9"/></svg>
                Table Settings
              </button>
            </div>
          }

          <!-- Transform -->
          <div class="p-2 px-3 border-bottom" style="border-color: var(--pb-slate-50);">
            <div class="fw-bold text-uppercase mb-1" style="font-size: 10px; color: var(--pb-slate-500); letter-spacing: 0.5px;">Transform</div>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px;">
              <div class="d-flex align-items-center" style="gap: 2px;">
                <span class="fw-bold" style="font-size: 8px; color: var(--pb-slate-400); width: 10px;">X</span>
                <input type="number" [ngModel]="round(sel.x)" (ngModelChange)="upd({x: +$event})" class="inp flex-grow-1" style="padding: 2px 6px; font-size: 10px;" />
              </div>
              <div class="d-flex align-items-center" style="gap: 2px;">
                <span class="fw-bold" style="font-size: 8px; color: var(--pb-slate-400); width: 10px;">Y</span>
                <input type="number" [ngModel]="round(sel.y)" (ngModelChange)="upd({y: +$event})" class="inp flex-grow-1" style="padding: 2px 6px; font-size: 10px;" />
              </div>
              <div class="d-flex align-items-center" style="gap: 2px;">
                <span class="fw-bold" style="font-size: 8px; color: var(--pb-slate-400); width: 10px;">W</span>
                <input type="number" [ngModel]="round(sel.w)" (ngModelChange)="upd({w: +$event})" class="inp flex-grow-1" style="padding: 2px 6px; font-size: 10px;" />
              </div>
              <div class="d-flex align-items-center" style="gap: 2px;">
                <span class="fw-bold" style="font-size: 8px; color: var(--pb-slate-400); width: 10px;">H</span>
                <input type="number" [ngModel]="round(sel.h)" (ngModelChange)="upd({h: +$event})" class="inp flex-grow-1" style="padding: 2px 6px; font-size: 10px;" />
              </div>
            </div>
            <div class="mt-1" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px;">
              <div class="d-flex align-items-center" style="gap: 2px;">
                <span class="fw-bold" style="font-size: 8px; color: var(--pb-slate-400);">R&deg;</span>
                <input type="number" [ngModel]="sel.rotation" (ngModelChange)="upd({rotation: +$event})" class="inp flex-grow-1" style="padding: 2px 6px; font-size: 10px;" />
              </div>
              <div class="d-flex align-items-center" style="gap: 2px;">
                <span class="fw-bold" style="font-size: 8px; color: var(--pb-slate-400);">Op</span>
                <input type="number" min="0" max="100" [ngModel]="round(sel.opacity * 100)" (ngModelChange)="upd({opacity: +$event / 100})" class="inp flex-grow-1" style="padding: 2px 6px; font-size: 10px;" />
              </div>
            </div>
            <div class="d-flex mt-1" style="gap: 2px;">
              <button (click)="state.moveLayer(sel.id, 'up')" class="layer-btn flex-grow-1">&#x25B2; Front</button>
              <button (click)="state.moveLayer(sel.id, 'down')" class="layer-btn flex-grow-1">&#x25BC; Back</button>
              <button (click)="upd({locked: !sel.locked})" class="layer-btn flex-grow-1" [style.color]="sel.locked ? '#2563EB' : 'var(--pb-slate-500)'">
                {{ sel.locked ? '&#x1F512;' : '&#x1F513;' }}
              </button>
            </div>
          </div>

          <!-- Fill (non-text) -->
          @if (sel.type !== 'text') {
            <div class="p-2 px-3 border-bottom" style="border-color: var(--pb-slate-50);">
              <div class="fw-bold text-uppercase mb-1" style="font-size: 10px; color: var(--pb-slate-500); letter-spacing: 0.5px;">Fill</div>
              <div class="d-flex flex-wrap gap-1 mb-1">
                @for (c of swatches; track c) {
                  <div (click)="upd({color: c})" class="rounded pb-cursor-pointer"
                    style="width: 20px; height: 20px; border: 2px solid;"
                    [style.background]="c"
                    [style.border-color]="sel.color === c ? '#1e293b' : 'transparent'"></div>
                }
              </div>
              <div class="d-flex gap-1">
                <input type="color" [value]="sel.color" (input)="upd({color: getValue($event)})" class="border-0 rounded pb-cursor-pointer" style="width: 28px; height: 24px;" />
                <input [ngModel]="sel.color" (ngModelChange)="upd({color: $event})" class="inp flex-grow-1" style="font-family: monospace; font-size: 10px;" />
              </div>
            </div>
          }

          <!-- Border -->
          <div class="p-2 px-3 border-bottom" style="border-color: var(--pb-slate-50);">
            <div class="fw-bold text-uppercase mb-1" style="font-size: 10px; color: var(--pb-slate-500); letter-spacing: 0.5px;">Border</div>
            <div class="d-flex align-items-center" style="gap: 2px;">
              <span class="fw-bold" style="font-size: 8px; color: var(--pb-slate-400);">Rad</span>
              <input type="number" min="0" [ngModel]="sel.borderRadius || 0" (ngModelChange)="upd({borderRadius: +$event})" class="inp flex-grow-1" style="padding: 2px 6px; font-size: 10px;" />
            </div>
          </div>

          <!-- Link -->
          <div class="p-2 px-3 border-bottom" style="border-color: var(--pb-slate-50);">
            <div class="fw-bold text-uppercase mb-1" style="font-size: 10px; color: var(--pb-slate-500); letter-spacing: 0.5px;">Link</div>
            <div class="d-flex gap-1">
              <input placeholder="https://..." class="inp flex-grow-1" style="font-size: 10px;" />
              <button class="d-flex align-items-center justify-content-center rounded bg-transparent pb-cursor-pointer" style="width: 24px; height: 24px; border: 1px solid #C7D2FE; color: #2563EB;">+</button>
            </div>
          </div>

          <!-- Ruler & Guide (shared section) -->
          <ng-container *ngTemplateOutlet="rulerGuideSection"></ng-container>
        } @else {
          <!-- Default properties when nothing selected -->
          <div class="">
            <ng-container *ngTemplateOutlet="rulerGuideSection"></ng-container>
            <div class="fw-bold text-uppercase m-3" style="font-size: 10px; letter-spacing: 0.5px; color: var(--pb-slate-500);">Link</div>
            <div class="d-flex gap-1 mx-3">
              <input placeholder="https://..." class="pb-input flex-grow-1" style="font-size: 10px;" />
              <button class="d-flex align-items-center justify-content-center border rounded pb-cursor-pointer" style="width: 28px; height: 28px; background: #fff; border-color: var(--pb-slate-200); color: var(--pb-primary);">+</button>
            </div>
          </div>
        }
      </div>
    </div>

    <!-- Shared Ruler & Guide Template -->
    <ng-template #rulerGuideSection>
      <div class="p-2 px-3" style="border-bottom: 1px solid var(--pb-slate-50);">
        <div class="fw-bold text-uppercase mb-2" style="font-size: 10px; letter-spacing: 0.5px; color: var(--pb-slate-500);">Ruler &amp; Guide</div>
        <select [ngModel]="state.unit()" (ngModelChange)="state.unit.set($event)" class="pb-input w-100 mb-2" style="font-size: 10px;">
          <option value="mm">Millimeters (mm)</option>
          <option value="px">Pixels (px)</option>
          <option value="in">Inches (in)</option>
          <option value="cm">Centimeters (cm)</option>
        </select>
        <div class="d-flex flex-column gap-2">
          <div class="d-flex align-items-center justify-content-between" style="font-size: 11px; color: var(--pb-slate-600);">
            <span>Ruler</span>
            <div (click)="state.showRulers.set(!state.showRulers())" class="position-relative pb-cursor-pointer" style="width: 36px; height: 20px; border-radius: 12px; transition: background 0.15s;" [style.background]="state.showRulers() ? '#3F7CFE' : '#CBD5E1'">
              <div class="position-absolute bg-white rounded-circle shadow-sm" style="width: 14px; height: 14px; top: 3px; transition: left 0.15s;" [style.left.px]="state.showRulers() ? 19 : 3"></div>
            </div>
          </div>
          <div class="d-flex align-items-center justify-content-between" style="font-size: 11px; color: var(--pb-slate-600);">
            <span>Guidelines</span>
            <div (click)="state.showGuides.set(!state.showGuides())" class="position-relative pb-cursor-pointer" style="width: 36px; height: 20px; border-radius: 12px; transition: background 0.15s;" [style.background]="state.showGuides() ? '#3F7CFE' : '#CBD5E1'">
              <div class="position-absolute bg-white rounded-circle shadow-sm" style="width: 14px; height: 14px; top: 3px; transition: left 0.15s;" [style.left.px]="state.showGuides() ? 19 : 3"></div>
            </div>
          </div>
          <div class="d-flex align-items-center justify-content-between" style="font-size: 11px; color: var(--pb-slate-600);">
            <span>Snap</span>
            <div (click)="state.snapEnabled.set(!state.snapEnabled())" class="position-relative pb-cursor-pointer" style="width: 36px; height: 20px; border-radius: 12px; transition: background 0.15s;" [style.background]="state.snapEnabled() ? '#3F7CFE' : '#CBD5E1'">
              <div class="position-absolute bg-white rounded-circle shadow-sm" style="width: 14px; height: 14px; top: 3px; transition: left 0.15s;" [style.left.px]="state.snapEnabled() ? 19 : 3"></div>
            </div>
          </div>
          <div class="d-flex align-items-center justify-content-between" style="font-size: 11px; color: var(--pb-slate-600);">
            <span>Grid</span>
            <div (click)="state.showGrid.set(!state.showGrid())" class="position-relative pb-cursor-pointer" style="width: 36px; height: 20px; border-radius: 12px; transition: background 0.15s;" [style.background]="state.showGrid() ? '#3F7CFE' : '#CBD5E1'">
              <div class="position-absolute bg-white rounded-circle shadow-sm" style="width: 14px; height: 14px; top: 3px; transition: left 0.15s;" [style.left.px]="state.showGrid() ? 19 : 3"></div>
            </div>
          </div>
        </div>
      </div>
    </ng-template>
  `,
  styles: [`
    .inp {
      padding: 4px 8px; border-radius: 4px; border: 1px solid var(--pb-slate-200);
      background: var(--pb-slate-50); color: var(--pb-slate-800); font-size: 11px; outline: none;
    }
    .tb-btn {
      width: 28px; height: 28px; border-radius: 4px; border: none;
      background: transparent; color: var(--pb-slate-500);
      cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0;
    }
    .tb-btn:hover { background: var(--pb-slate-100); }
    .btn-outline {
      display: flex; align-items: center; gap: 4px; padding: 6px 12px;
      border-radius: 8px; border: 1px solid var(--pb-slate-200); background: #fff;
      color: var(--pb-slate-600); font-weight: 600; font-size: 11px; cursor: pointer;
    }
    .layer-btn {
      font-size: 9px; color: var(--pb-slate-500); border: 1px solid var(--pb-slate-200);
      border-radius: 4px; padding: 4px 0; background: transparent; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 2px;
    }
  `]
})
export class RightPanelComponent {
  state = inject(CanvasStateService);
  openTableSettings = output<number>();
  openQrSettings = output<number>();

  get sel() { return this.state.selectedElement()!; }

  fonts = FONTS;
  sizes = FONT_SIZES;
  weights = FONT_WEIGHTS;
  swatches = COLOR_SWATCHES;

  aligns = [
    { key: 'left' as const, label: '&#x2190;' },
    { key: 'center' as const, label: '&#x2194;' },
    { key: 'right' as const, label: '&#x2192;' },
    { key: 'justify' as const, label: '&#x2550;' },
  ];

  transformFields = [
    { label: 'X', key: 'x' as const },
    { label: 'Y', key: 'y' as const },
    { label: 'W', key: 'w' as const },
    { label: 'H', key: 'h' as const },
  ];

  reversedElements() {
    return [...this.state.elements()].reverse();
  }

  round(n: number): number {
    return Math.round(n);
  }

  upd(props: any): void {
    const sel = this.state.selectedElement();
    if (sel) this.state.updateElement(sel.id, props);
  }

  getValue(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  toggleVisibility(e: MouseEvent, el: any): void {
    e.stopPropagation();
    this.state.updateElement(el.id, { visible: !el.visible });
  }

  toggleLock(e: MouseEvent, el: any): void {
    e.stopPropagation();
    this.state.updateElement(el.id, { locked: !el.locked });
  }
}
