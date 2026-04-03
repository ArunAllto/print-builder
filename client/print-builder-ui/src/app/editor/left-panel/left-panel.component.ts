import { Component, inject, signal, output } from '@angular/core';
import { DragDropService } from '../../core/services/drag-drop.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CanvasStateService } from '../../core/services/canvas-state.service';
import { PAPER_SIZES } from '../../core/models/template.model';

@Component({
  selector: 'app-left-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  host: { style: 'display: contents;' },
  template: `
    <div class="bg-white flex-shrink-0 position-relative" style="width: 230px; border-right: 1px solid var(--pb-slate-200); overflow-x: hidden; overflow-y: auto;">

      <!-- ══ INNER DRAWER OVERLAY ══ -->
      @if (activeDrawer()) {
        <div class="position-absolute pb-inset-0 bg-white d-flex flex-column pb-drawer" style="z-index: 50;">
          <!-- Drawer Header -->
          <div class="d-flex align-items-center gap-2 px-3 border-bottom flex-shrink-0" style="padding-top: 10px; padding-bottom: 10px; background: linear-gradient(to right, #EFF6FF, #fff);">
            <button (click)="activeDrawer.set(null)" class="d-flex align-items-center justify-content-center rounded-circle border-0 pb-cursor-pointer" style="width: 24px; height: 24px; background: #DBEAFE; color: #2563EB;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <span class="fw-bold pb-text-primary">{{ drawerTitle() }}</span>
          </div>

          <!-- Drawer Content -->
          <div class="flex-grow-1 overflow-auto p-3">

            <!-- ═══ TEXT DRAWER ═══ -->
            @if (activeDrawer() === 'text') {
              <div class="pb-grid pb-grid-3 gap-3">
                <button (click)="addTextType('heading')" class="drawer-item">
                  <div style="width:56px;height:56px;" class="pb-rounded-lg d-flex align-items-center justify-content-center bg-white border" style="border-color: var(--pb-slate-200);">
                    <span style="font-size:28px; font-weight:800; color: var(--pb-slate-400);">H</span>
                  </div>
                  <span class="mt-1 fw-medium" style="font-size:10px; color: var(--pb-slate-600);">Heading</span>
                </button>
                <button (click)="addTextType('textbox')" class="drawer-item">
                  <div style="width:56px;height:56px;" class="pb-rounded-lg d-flex align-items-center justify-content-center bg-white border" style="border-color: var(--pb-slate-200);">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h4"/><path d="M9 9v6"/></svg>
                  </div>
                  <span class="mt-1 fw-medium" style="font-size:10px; color: var(--pb-slate-600);">Text Box</span>
                </button>
                <button (click)="addTextType('paragraph')" class="drawer-item">
                  <div style="width:56px;height:56px;" class="pb-rounded-lg d-flex align-items-center justify-content-center bg-white border" style="border-color: var(--pb-slate-200);">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="3" y1="14" x2="17" y2="14"/><line x1="3" y1="18" x2="13" y2="18"/></svg>
                  </div>
                  <span class="mt-1 fw-medium" style="font-size:10px; color: var(--pb-slate-600);">Paragraph</span>
                </button>
              </div>
            }

            <!-- ═══ SHAPES DRAWER ═══ -->
            @if (activeDrawer() === 'shapes') {
              <div class="fw-bold pb-text-slate-400 text-uppercase  mb-2">Basic Shapes</div>
              <div class="pb-grid pb-grid-3 gap-2 mb-4">
                @for (s of shapeItems; track s.label) {
                  <button (mousedown)="startShapeDrag($event, s)" class="drawer-item">
                    <div style="width:40px;height:40px;" class="pb-rounded-lg d-flex align-items-center justify-content-center pb-bg-slate-50 pb-transition" [style.color]="s.color">
                      <svg width="24" height="24" viewBox="0 0 40 40" fill="none" [innerHTML]="s.svg"></svg>
                    </div>
                    <span class="text-[9px] fw-medium pb-text-slate-600 mt-1">{{ s.label }}</span>
                  </button>
                }
              </div>
              <div class="fw-bold pb-text-slate-400 text-uppercase  mb-2">Arrows &amp; Connectors</div>
              <div class="pb-grid pb-grid-3 gap-2">
                @for (a of arrowItems; track a.label) {
                  <button (mousedown)="startShapeDrag($event, a)" class="drawer-item">
                    <div style="width:40px;height:40px;" class="pb-rounded-lg d-flex align-items-center justify-content-center pb-bg-slate-50 pb-transition pb-text-purple">
                      <svg width="24" height="24" viewBox="0 0 40 40" fill="none" [innerHTML]="a.svg"></svg>
                    </div>
                    <span class="text-[9px] fw-medium pb-text-slate-600 mt-1">{{ a.label }}</span>
                  </button>
                }
              </div>
            }

            <!-- ═══ IMAGE DRAWER ═══ -->
            @if (activeDrawer() === 'image') {
              <div>
                <!-- Drag & Drop Zone -->
                <div class="w-100 pb-rounded-xl border-2 pb-border-dashed pb-border-primary bg-white p-5 d-flex flex-column align-items-center justify-content-center text-center pb-cursor-pointer pb-transition mb-1"
                  (click)="fileInput.click()"
                  (dragover)="$event.preventDefault()"
                  (drop)="onFileDrop($event)">
                  <!-- Image icon -->
                  <div class="mb-2">
                    <svg width="48" height="48" viewBox="0 0 64 64" fill="none">
                      <rect x="8" y="12" width="36" height="36" rx="4" fill="#60A5FA" opacity="0.15"/>
                      <rect x="20" y="8" width="36" height="36" rx="4" fill="#818CF8" opacity="0.15"/>
                      <rect x="14" y="16" width="32" height="28" rx="4" fill="#FBBF24" opacity="0.25"/>
                      <path d="M14 36l8-8 6 6 4-4 14 10v2a4 4 0 01-4 4H18a4 4 0 01-4-4v-6z" fill="#60A5FA" opacity="0.4"/>
                      <circle cx="24" cy="26" r="4" fill="#60A5FA" opacity="0.5"/>
                    </svg>
                  </div>
                  <div class="text-[12px]fw-bold pb-text-slate-700 mb-0.5">Drag and drop</div>
                  <div class="text-[10px] pb-text-slate-400 mb-3">here to upload file or</div>
                  <div class="px-6 py-1.5 rounded-pill border pb-border-primary pb-text-primary text-[11px] fw-semibold pb-transition">
                    Browse
                  </div>
                  <input #fileInput type="file" accept="image/*" class="d-none" (change)="onFileSelected($event)" />
                </div>

                <!-- Divider -->
                <div class="d-flex align-items-center gap-3 my-3">
                  <div class="flex-grow-1 h-px pb-bg-slate-100"></div>
                  <span class="text-[10px] pb-text-slate-400">or</span>
                  <div class="flex-grow-1 h-px pb-bg-slate-100"></div>
                </div>

                <!-- URL Input -->
                <div class="mb-3">
                  <label class="text-[11px] fw-semibold pb-text-slate-600 d-block mb-1.5">URL :</label>
                  <input [(ngModel)]="imageUrl" placeholder="https://example.com/image.png" class="inp w-100 py-2" />
                </div>

                <div class="d-flex justify-content-end">
                  <button (click)="insertImageFromUrl()" class="px-6 py-2 pb-rounded-xl  text-whitefw-bold text-[11px] border-none pb-cursor-pointer pb-shadow pb-transition">
                    Insert
                  </button>
                </div>
              </div>
            }

            <!-- ═══ QR CODE DRAWER (Template Gallery) ═══ -->
            @if (activeDrawer() === 'qr') {
              <div>
                <div class="fw-bold pb-text-slate-400 text-uppercase  mb-2">QR Code Templates</div>
                <div class="pb-grid pb-grid-4 gap-2 mb-3">
                  @for (tpl of qrTemplates; track tpl.label) {
                    <button (click)="insertQrTemplate(tpl)" class="pb-rounded-xl border pb-border bg-white pb-cursor-pointer pb-transition d-flex align-items-center justify-content-center" style="width: 100%; aspect-ratio: 1; padding: 4px;">
                      <div style="width: 100%; height: 100%; display: grid; grid-template-columns: repeat(5, 1fr); gap: 1px; padding: 2px; border-radius: 4px;" [style.background]="tpl.bg">
                        @for (cell of qrMiniCells; let ci = $index; track ci) {
                          <div style="aspect-ratio: 1;" [style.background]="qrMiniPattern.includes(ci) ? tpl.fg : tpl.bg" [style.border-radius.px]="tpl.dotRound ? 2 : 0"></div>
                        }
                      </div>
                    </button>
                  }
                </div>
                <div class="text-[8px] pb-text-slate-400 text-center mb-3">Click a template to insert &bull; Use settings icon on canvas to customize</div>
                <div class="border-top pb-border pt-3">
                  <div class="fw-bold pb-text-slate-400 text-uppercase  mb-2">Quick Settings</div>
                  <div>
                    <label class="text-[10px] fw-semibold pb-text-slate-600 d-block mb-1">QR Data / URL</label>
                    <input [(ngModel)]="qrData" placeholder="https://example.com" class="inp w-full" />
                  </div>
                  <div class="pb-grid pb-grid-2 gap-2 mt-2">
                    <div>
                      <label class="text-[10px] fw-semibold pb-text-slate-600 d-block mb-1">Size (px)</label>
                      <input type="number" [(ngModel)]="qrSize" class="inp w-full" />
                    </div>
                    <div>
                      <label class="text-[10px] fw-semibold pb-text-slate-600 d-block mb-1">Error Level</label>
                      <select [(ngModel)]="qrErrorLevel" class="inp w-full">
                        <option value="L">Low (7%)</option><option value="M">Medium (15%)</option><option value="Q">Quartile (25%)</option><option value="H">High (30%)</option>
                      </select>
                    </div>
                  </div>
                  <button (click)="insertQr()" class="w-100 mt-3 py-2 border-0 rounded-3 text-white fw-bold pb-cursor-pointer shadow-sm" style="font-size: 11px; background: var(--ct-primary);">
                    Insert QR Code
                  </button>
                </div>
              </div>
            }

            <!-- ═══ BARCODE DRAWER ═══ -->
            @if (activeDrawer() === 'barcode') {
              <div class="d-grid gap-2">
                <div>
                  <label class="text-[10px] fw-semibold pb-text-slate-600 d-block mb-1">Barcode Type</label>
                  <select [(ngModel)]="barcodeType" class="inp w-full">
                    <option value="CODE128">Code 128</option>
                    <option value="CODE39">Code 39</option>
                    <option value="EAN13">EAN-13</option>
                    <option value="EAN8">EAN-8</option>
                    <option value="UPC">UPC-A</option>
                    <option value="ITF">ITF</option>
                  </select>
                </div>
                <div>
                  <label class="text-[10px] fw-semibold pb-text-slate-600 d-block mb-1">Value</label>
                  <input [(ngModel)]="barcodeValue" placeholder="123456789" class="inp w-full" />
                </div>
                <div class="pb-grid pb-grid-2 gap-2">
                  <div>
                    <label class="text-[10px] fw-semibold pb-text-slate-600 d-block mb-1">Width</label>
                    <input type="number" [(ngModel)]="barcodeW" class="inp w-full" />
                  </div>
                  <div>
                    <label class="text-[10px] fw-semibold pb-text-slate-600 d-block mb-1">Height</label>
                    <input type="number" [(ngModel)]="barcodeH" class="inp w-full" />
                  </div>
                </div>
                <label class="d-flex align-items-center gap-2 text-[10px] pb-text-slate-600 pb-cursor-pointer">
                  <input type="checkbox" [(ngModel)]="barcodeShowText" class=" w-3.5 h-3.5" /> Show text below barcode
                </label>
                <button (click)="insertBarcode()" class="w-100 py-2 border-0 rounded-3 text-white fw-bold pb-cursor-pointer shadow-sm" style="font-size: 11px; background: var(--ct-primary);">
                  Insert Barcode
                </button>
              </div>
            }

            <!-- ═══ ASSETS DRAWER ═══ -->
            @if (activeDrawer() === 'assets') {
              <div class="fw-bold pb-text-slate-400 text-uppercase  mb-2">Business Assets</div>
              <div class="pb-grid pb-grid-2 gap-2 mb-4">
                @for (a of assetItems; track a.label) {
                  <button (click)="addFromDrawer('block'); activeDrawer.set(null)" class="drawer-item-wide">
                    <div class="w-100  pb-rounded-lg d-flex align-items-center justify-content-center pb-transition" [style.background]="a.bg">
                      <span class="text-2xl">{{ a.emoji }}</span>
                    </div>
                    <span class="text-[9px] fw-medium pb-text-slate-600 mt-1.5">{{ a.label }}</span>
                  </button>
                }
              </div>
            }

            <!-- ═══ ICONS DRAWER ═══ -->
            @if (activeDrawer() === 'icons') {
              <div class="mb-3">
                <input placeholder="Search icons..." class="inp w-100 text-[10px]" />
              </div>
              <div class="fw-bold pb-text-slate-400 text-uppercase  mb-2">Popular</div>
              <div class="pb-grid pb-grid-5 gap-1.5 mb-4">
                @for (ic of iconGridPopular; track ic.char) {
                  <button (click)="addIcon(ic.char)" class="w-100  pb-rounded-lg border pb-border bg-white d-flex align-items-center justify-content-center pb-cursor-pointer  pb-transition" [title]="ic.name">
                    {{ ic.char }}
                  </button>
                }
              </div>
              <div class="fw-bold pb-text-slate-400 text-uppercase  mb-2">Business</div>
              <div class="pb-grid pb-grid-5 gap-1.5 mb-4">
                @for (ic of iconGridBusiness; track ic.char) {
                  <button (click)="addIcon(ic.char)" class="w-100  pb-rounded-lg border pb-border bg-white d-flex align-items-center justify-content-center pb-cursor-pointer  pb-transition" [title]="ic.name">
                    {{ ic.char }}
                  </button>
                }
              </div>
              <div class="fw-bold pb-text-slate-400 text-uppercase  mb-2">Arrows &amp; Symbols</div>
              <div class="pb-grid pb-grid-5 gap-1.5">
                @for (ic of iconGridArrows; track ic.char) {
                  <button (click)="addIcon(ic.char)" class="w-100  pb-rounded-lg border pb-border bg-white d-flex align-items-center justify-content-center pb-cursor-pointer  pb-transition" [title]="ic.name">
                    {{ ic.char }}
                  </button>
                }
              </div>
            }

            <!-- ═══ HEADERS DRAWER ═══ -->
            @if (activeDrawer() === 'headers') {
              <div class="fw-bold pb-text-slate-400 text-uppercase  mb-2">Header Templates</div>
              <div class="d-grid gap-2">
                @for (h of headerTemplates; track h.label) {
                  <button (click)="addHeaderTemplate(h)" class="w-100 pb-rounded-xl overflow-hidden border pb-border pb-cursor-pointer pb-transition text-start">
                    <div class="h-10 d-flex align-items-center px-3 text-white fw-bold" [style.background]="h.bg">
                      {{ h.label }}
                      <span class="ml-auto text-[8px] opacity-70">{{ h.sub }}</span>
                    </div>
                    <div class="px-3 py-1.5 text-[8px] pb-text-slate-400">{{ h.desc }}</div>
                  </button>
                }
              </div>
            }

            <!-- ═══ FOOTERS DRAWER ═══ -->
            @if (activeDrawer() === 'footers') {
              <div class="fw-bold pb-text-slate-400 text-uppercase  mb-2">Footer Templates</div>
              <div class="d-grid gap-2">
                @for (f of footerTemplates; track f.label) {
                  <button (click)="addFooterTemplate(f)" class="w-100 pb-rounded-xl overflow-hidden border pb-border pb-cursor-pointer pb-transition text-start">
                    <div class="h-8 d-flex align-items-center justify-content-center px-3 text-[9px] pb-text-slate-500 fw-medium" [style.background]="f.bg">
                      {{ f.label }}
                    </div>
                    <div class="px-3 py-1.5 text-[8px] pb-text-slate-400">{{ f.desc }}</div>
                  </button>
                }
              </div>
            }

            <!-- ═══ WATERMARK TEXT DRAWER ═══ -->
            @if (activeDrawer() === 'watermark') {
              <div>
                <label class="fw-medium d-block mb-1" style="font-size:11px; color: var(--pb-slate-500);">Watermark Text :</label>
                <input [(ngModel)]="watermarkText" placeholder="CONFIDENTIAL" class="pb-input w-100 mb-3" style="padding: 10px;" />

                <select class="pb-input w-100 mb-2">
                  <option>Nunito (Body)</option>
                  @for (f of fonts; track f) { <option>{{ f }}</option> }
                </select>
                <div class="d-flex gap-2 mb-3">
                  <select class="pb-input flex-grow-1"><option>Medium</option><option>Light</option><option>Regular</option><option>Semi Bold</option><option>Bold</option></select>
                  <select class="pb-input" style="width: 70px;"><option>10px</option><option>12px</option><option>14px</option><option>18px</option><option>24px</option><option>36px</option><option>48px</option><option>72px</option></select>
                </div>
                <div class="d-flex align-items-center gap-2 mb-3">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82"/></svg>
                  <input type="color" [(ngModel)]="watermarkColor" class="border-0 rounded pb-cursor-pointer" style="width:28px; height:28px;" />
                  <input [(ngModel)]="watermarkColor" class="pb-input flex-grow-1" style="font-family: monospace; font-size: 11px;" />
                </div>
                <div class="d-flex gap-2 mb-3">
                  <button class="flex-grow-1 d-flex align-items-center justify-content-center gap-1 py-2 border rounded-3 pb-cursor-pointer" [style.background]="watermarkPosition === 'tile' ? '#EFF6FF' : '#fff'" [style.border-color]="watermarkPosition === 'tile' ? '#93C5FD' : 'var(--pb-slate-200)'" [style.color]="watermarkPosition === 'tile' ? '#2563EB' : 'var(--pb-slate-500)'" (click)="watermarkPosition = 'tile'" style="font-size: 11px; font-weight: 600;">
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/><rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg> Tile
                  </button>
                  <button class="flex-grow-1 d-flex align-items-center justify-content-center gap-1 py-2 border rounded-3 pb-cursor-pointer" [style.background]="watermarkPosition === 'center' ? '#EFF6FF' : '#fff'" [style.border-color]="watermarkPosition === 'center' ? '#93C5FD' : 'var(--pb-slate-200)'" [style.color]="watermarkPosition === 'center' ? '#2563EB' : 'var(--pb-slate-500)'" (click)="watermarkPosition = 'center'" style="font-size: 11px; font-weight: 600;">
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="1" width="14" height="14" rx="2"/><rect x="5" y="5" width="6" height="6" rx="1"/></svg> Center
                  </button>
                  <div class="d-flex align-items-center gap-1 px-2 border rounded-3" style="border-color: var(--pb-slate-200);">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>
                    <input type="number" [(ngModel)]="watermarkRotation" class="border-0 bg-transparent" style="width: 32px; font-size: 11px; outline: none;" /><span style="font-size: 10px; color: var(--pb-slate-400);">&deg;</span>
                  </div>
                </div>
                <div class="d-flex align-items-center gap-2 mb-1">
                  <div class="form-check form-switch" style="padding-left: 2.5em;">
                    <input class="form-check-input" type="checkbox" checked style="cursor: pointer;" />
                  </div>
                </div>
                <div class="d-flex align-items-center justify-content-between">
                  <span style="font-size: 11px; color: var(--pb-slate-500);">Opacity</span>
                  <span class="fw-bold" style="font-size: 11px;">{{ watermarkOpacity }}%</span>
                </div>
                <input type="range" min="0" max="100" [(ngModel)]="watermarkOpacity" class="w-100" style="accent-color: #3B82F6;" />
                <button (click)="applyWatermark()" class="w-100 mt-3 py-2 border-0 rounded-3 text-white fw-bold pb-cursor-pointer shadow-sm" style="font-size: 11px; background: var(--ct-primary);">Apply Watermark</button>
              </div>
            }

            <!-- ═══ WATERMARK IMAGE DRAWER ═══ -->
            @if (activeDrawer() === 'watermark-image') {
              <div>
                <!-- Drag & Drop + Browse -->
                <div class="w-100 rounded-3 p-4 d-flex flex-column align-items-center justify-content-center text-center pb-cursor-pointer mb-3"
                  style="border: 2px dashed #BFDBFE; background: #FAFBFF;"
                  (click)="wmFileInput.click()"
                  (dragover)="$event.preventDefault()"
                  (drop)="onWmFileDrop($event)">
                  <svg width="48" height="48" viewBox="0 0 64 64" fill="none" class="mb-2">
                    <rect x="8" y="12" width="36" height="36" rx="4" fill="#60A5FA" opacity="0.15"/>
                    <rect x="20" y="8" width="36" height="36" rx="4" fill="#818CF8" opacity="0.15"/>
                    <rect x="14" y="16" width="32" height="28" rx="4" fill="#FBBF24" opacity="0.25"/>
                  </svg>
                  <div class="fw-bold mb-1" style="font-size: 12px;">Drag and drop</div>
                  <div class="mb-2" style="font-size: 10px; color: var(--pb-slate-400);">here to upload file or</div>
                  <div class="px-4 py-1 rounded-pill border fw-semibold" style="border-color: #93C5FD; color: #2563EB; font-size: 11px;">Browse</div>
                  <input #wmFileInput type="file" accept="image/*" class="d-none" (change)="onWmFileSelected($event)" />
                </div>
                @if (wmFileName) {
                  <div class="d-flex align-items-center gap-2 mb-3 p-2 rounded-3 border" style="border-color: #BBF7D0; background: #F0FDF4;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                    <span class="fw-medium text-truncate" style="font-size: 10px; color: #16A34A;">{{ wmFileName }}</span>
                  </div>
                }
                <div class="d-flex align-items-center gap-3 my-3"><div class="flex-grow-1" style="height:1px; background: var(--pb-slate-200);"></div><span style="font-size:10px; color: var(--pb-slate-400);">or</span><div class="flex-grow-1" style="height:1px; background: var(--pb-slate-200);"></div></div>
                <label class="fw-medium d-block mb-1" style="font-size:11px; color: var(--pb-slate-500);">URL :</label>
                <input [(ngModel)]="wmImageUrl" class="pb-input w-100 mb-3" style="padding: 10px;" placeholder="https://..." />
                <div class="d-flex gap-2 mb-3">
                  <button class="flex-grow-1 d-flex align-items-center justify-content-center gap-1 py-2 border rounded-3 pb-cursor-pointer" [style.background]="watermarkPosition === 'tile' ? '#EFF6FF' : '#fff'" [style.border-color]="watermarkPosition === 'tile' ? '#93C5FD' : 'var(--pb-slate-200)'" [style.color]="watermarkPosition === 'tile' ? '#2563EB' : 'var(--pb-slate-500)'" (click)="watermarkPosition = 'tile'" style="font-size: 11px; font-weight: 600;">
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/><rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg> Tile
                  </button>
                  <button class="flex-grow-1 d-flex align-items-center justify-content-center gap-1 py-2 border rounded-3 pb-cursor-pointer" [style.background]="watermarkPosition === 'center' ? '#EFF6FF' : '#fff'" [style.border-color]="watermarkPosition === 'center' ? '#93C5FD' : 'var(--pb-slate-200)'" [style.color]="watermarkPosition === 'center' ? '#2563EB' : 'var(--pb-slate-500)'" (click)="watermarkPosition = 'center'" style="font-size: 11px; font-weight: 600;">
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="1" width="14" height="14" rx="2"/><rect x="5" y="5" width="6" height="6" rx="1"/></svg> Center
                  </button>
                  <div class="d-flex align-items-center gap-1 px-2 border rounded-3" style="border-color: var(--pb-slate-200);">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>
                    <input type="number" [(ngModel)]="wmRotation" class="border-0 bg-transparent" style="width: 28px; font-size: 11px; outline: none;" /><span style="font-size: 10px; color: var(--pb-slate-400);">&deg;</span>
                  </div>
                </div>
                <div class="d-flex align-items-center justify-content-between mb-1">
                  <span style="font-size: 11px; color: var(--pb-slate-500);">Opacity</span>
                  <span class="fw-bold" style="font-size: 11px;">{{ wmOpacity }}%</span>
                </div>
                <input type="range" min="0" max="100" [(ngModel)]="wmOpacity" class="w-100" style="accent-color: #3B82F6;" />
                <button (click)="applyWatermarkImage()" class="w-100 mt-3 py-2 border-0 rounded-3 text-white fw-bold pb-cursor-pointer shadow-sm" style="font-size: 11px; background: var(--ct-primary);">Apply</button>
              </div>
            }

            <!-- ═══ PAGE COLOR DRAWER ═══ -->
            @if (activeDrawer() === 'page-color') {
              <div>
                <!-- Color Picker (native) -->
                <div class="d-flex align-items-center justify-content-center mb-3 position-relative pb-cursor-pointer" (click)="pageColorInput.click()">
                  <div class="w-100 rounded-3 overflow-hidden" style="height: 150px;" [style.background]="selectedPageColor"></div>
                  <div class="position-absolute d-flex align-items-center justify-content-center rounded-circle bg-white shadow" style="width: 32px; height: 32px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--pb-slate-500)" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </div>
                  <input #pageColorInput type="color" [(ngModel)]="selectedPageColor" class="d-none" />
                </div>
                <!-- Hex input -->
                <div class="mb-3">
                  <label class="fw-medium d-block mb-1" style="font-size: 10px; color: var(--pb-slate-500);">HEX</label>
                  <div class="d-flex align-items-center gap-2">
                    <div class="rounded" style="width: 28px; height: 28px; border: 1px solid var(--pb-slate-200);" [style.background]="selectedPageColor"></div>
                    <input [(ngModel)]="selectedPageColor" class="pb-input flex-grow-1" style="font-family: monospace; font-size: 13px; padding: 8px 12px;" />
                  </div>
                </div>
                <!-- Theme Colors -->
                <label class="fw-medium d-block mb-1" style="font-size: 10px; color: var(--pb-slate-500);">Theme Colors</label>
                <div style="display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px;" class="mb-2">
                  @for (c of themeColors; track c) {
                    <div (click)="selectedPageColor = c" class="pb-cursor-pointer rounded" style="aspect-ratio:1; border: 1px solid #E2E8F0;" [style.background]="c" [style.box-shadow]="selectedPageColor === c ? '0 0 0 2px #2563EB' : 'none'"></div>
                  }
                </div>
                <!-- Standard Colors -->
                <label class="fw-medium d-block mb-1" style="font-size: 10px; color: var(--pb-slate-500);">Standard Colors</label>
                <div style="display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px;" class="mb-3">
                  @for (c of standardColors; track c) {
                    <div (click)="selectedPageColor = c" class="pb-cursor-pointer rounded" style="aspect-ratio:1;" [style.background]="c" [style.box-shadow]="selectedPageColor === c ? '0 0 0 2px #2563EB' : 'none'"></div>
                  }
                </div>
                <div class="d-flex gap-2">
                  <button (click)="activeDrawer.set(null)" class="flex-grow-1 py-2 border rounded-3 bg-white fw-semibold pb-cursor-pointer" style="font-size: 11px; color: var(--pb-slate-600); border-color: var(--pb-slate-200);">Cancel</button>
                  <button (click)="applyPageColor()" class="flex-grow-1 py-2 border-0 rounded-3 text-white fw-bold pb-cursor-pointer shadow-sm" style="font-size: 11px; background: #2563EB;">Apply</button>
                </div>
              </div>
            }

            <!-- ═══ PAGE BORDER DRAWER ═══ -->
            @if (activeDrawer() === 'page-border') {
              <div>
                <label class="fw-medium d-block mb-1" style="font-size:11px; color: var(--pb-slate-500);">Style</label>
                <div class="d-flex align-items-center gap-2 mb-3 p-2 border rounded-3" style="border-color: var(--pb-slate-200);">
                  <div class="flex-grow-1" style="height: 2px; background: #000;"></div>
                  <select class="pb-input" style="width: 80px; font-size: 11px;">
                    <option>Solid</option><option>Dashed</option><option>Dotted</option><option>Double</option><option>None</option>
                  </select>
                </div>
                <label class="fw-medium d-block mb-1" style="font-size:11px; color: var(--pb-slate-500);">Border Color</label>
                <div class="d-flex align-items-center gap-2 mb-3 p-2 border rounded-3" style="border-color: var(--pb-slate-200);">
                  <div class="rounded" style="width: 24px; height: 24px; background: #2ACA94;"></div>
                  <span class="fw-medium" style="font-size: 12px;">Table Border</span>
                </div>
                <label class="fw-medium d-block mb-1" style="font-size:11px; color: var(--pb-slate-500);">Border width</label>
                <div class="d-flex align-items-center gap-2 p-2 border rounded-3" style="border-color: var(--pb-slate-200);">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2"><line x1="3" y1="8" x2="21" y2="8"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="16" x2="21" y2="16"/></svg>
                  <span class="fw-medium" style="font-size: 12px;">1px</span>
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- ══ CONFIGURATION (always visible) ══ -->
      <div class="p-2.5 px-3 border-bottom pb-border bg-gradient-to-r from-blue-50/50 to-white">
        <div class="d-flex align-items-center gap-1.5 mb-2">
          <div class="w-5 h-5 rounded pb-bg-slate-100 d-flex align-items-center justify-center">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9"/></svg>
          </div>
          <span class="fw-bold text-uppercase  pb-text-primary">Configuration</span>
        </div>
        @for (f of configFields; track f.key) {
          <div class="mb-1.5">
            <label class="text-[9px] pb-text-slate-500 fw-medium d-block mb-0.5">{{ f.label }}</label>
            <select [ngModel]="state.config()[f.key]" (ngModelChange)="updateConfig(f.key, $event)" class="inp w-100 text-[10px]">
              <option value="">Select {{ f.label }}</option>
              @for (o of f.options; track o) { <option [value]="o">{{ o }}</option> }
            </select>
          </div>
        }
      </div>

      <!-- ══ MODE TITLE ══ -->
      <div class="py-2 px-3 border-bottom" style="border-color: var(--pb-slate-100);">
        <div class="d-flex align-items-center justify-content-between">
          <span class="fw-bold" style="font-size: 13px; color: var(--pb-slate-700);">{{ getModeTitle() }}</span>
          @if (showSearch()) {
            <div class="d-flex align-items-center gap-1" style="animation: fadeIn 0.2s;">
              <input [(ngModel)]="state.searchQuery" placeholder="Search..." class="pb-input" style="width: 110px; font-size: 10px; padding: 4px 8px;" autofocus />
              <button (click)="showSearch.set(false); state.searchQuery.set('')" class="border-0 bg-transparent pb-cursor-pointer" style="color: var(--pb-slate-400); font-size: 14px;">&times;</button>
            </div>
          } @else {
            <button (click)="showSearch.set(true)" class="d-flex align-items-center justify-content-center border-0 bg-transparent pb-cursor-pointer pb-transition" style="width: 28px; height: 28px; color: var(--pb-slate-400); border-radius: 6px;" title="Search">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </button>
          }
        </div>
      </div>

      <!-- ═══════ INSERT MODE ═══════ -->
      @if (state.leftPanelMode() === 'insert') {
        <!-- Elements -->
        <div class="border-bottom pb-border">
          <div (click)="sections.el = !sections.el" class="d-flex justify-content-between align-items-center fw-bold pb-text-primary text-uppercase  px-3 py-2 pb-cursor-pointer user-select-none pb-transition">
            Elements <span class="text-xs transition-transform" [style.transform]="sections.el ? 'rotate(0)' : 'rotate(-90deg)'">&#9662;</span>
          </div>
          @if (sections.el) {
            <div class="pb-grid pb-grid-3 gap-1 px-2 pb-2">
              <button (click)="activeDrawer.set('text')" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-primary">T</div>Text <span class="arrow">&#x203A;</span></button>
              <button (click)="activeDrawer.set('shapes')" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-purple">&#x25CB;</div>Shapes <span class="arrow">&#x203A;</span></button>
              <button (click)="activeDrawer.set('image')" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-amber">&#x1F5BC;</div>Image <span class="arrow">&#x203A;</span></button>
              <button (click)="activeDrawer.set('qr')" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-emerald">&#x25A3;</div>QR Code <span class="arrow">&#x203A;</span></button>
              <button (click)="openAssetsPanel.emit()" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-amber">&#x2B21;</div>Assets <span class="arrow">&#x203A;</span></button>
              <button (click)="activeDrawer.set('barcode')" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-primary">&#x2502;</div>Barcode <span class="arrow">&#x203A;</span></button>
            </div>
          }
        </div>
        <!-- Grids -->
        <div class="border-bottom pb-border">
          <div (click)="sections.gr = !sections.gr" class="d-flex justify-content-between align-items-center fw-bold pb-text-emerald text-uppercase  px-3 py-2 pb-cursor-pointer user-select-none pb-transition">
            Grids <span class="text-xs transition-transform" [style.transform]="sections.gr ? 'rotate(0)' : 'rotate(-90deg)'">&#9662;</span>
          </div>
          @if (sections.gr) {
            <div class="pb-grid pb-grid-3 gap-1 px-2 pb-2">
              <button (mousedown)="startElementDrag($event, 'table', 'Table')" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-primary">&#x25A6;</div>Table</button>
              <button (mousedown)="startElementDrag($event, 'totals', 'Totals', {w:260,h:140})" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-emerald">&#x2211;</div>Totals</button>
              <button (mousedown)="startElementDrag($event, 'columns', 'Columns', {w:300,h:100})" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-purple">&#x2261;</div>Columns</button>
            </div>
          }
        </div>
        <!-- Wrapper -->
        <div class="border-bottom pb-border">
          <div (click)="sections.wr = !sections.wr" class="d-flex justify-content-between align-items-center fw-bold pb-text-purple text-uppercase  px-3 py-2 pb-cursor-pointer user-select-none pb-transition">
            Wrapper <span class="text-xs transition-transform" [style.transform]="sections.wr ? 'rotate(0)' : 'rotate(-90deg)'">&#9662;</span>
          </div>
          @if (sections.wr) {
            <div class="pb-grid pb-grid-3 gap-1 px-2 pb-2">
              <button (click)="openHeaderPanel.emit()" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-primary">&#x25AC;</div>Headers <span class="arrow">&#x203A;</span></button>
              <button (click)="openHeaderPanel.emit()" class="insert-btn"><div class="insert-icon pb-bg-slate-100 pb-text-slate-500">&#x25AD;</div>Footers <span class="arrow">&#x203A;</span></button>
              <button (mousedown)="startElementDrag($event, 'block', 'Block', {w:200,h:120})" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-red">&#x25A1;</div>Blocks</button>
            </div>
          }
        </div>
        <!-- Illustration -->
        <div class="border-bottom pb-border">
          <div (click)="sections.il = !sections.il" class="d-flex justify-content-between align-items-center fw-bold pb-text-amber text-uppercase  px-3 py-2 pb-cursor-pointer user-select-none pb-transition">
            Illustration <span class="text-xs transition-transform" [style.transform]="sections.il ? 'rotate(0)' : 'rotate(-90deg)'">&#9662;</span>
          </div>
          @if (sections.il) {
            <div class="pb-grid pb-grid-3 gap-1 px-2 pb-2">
              <button (click)="activeDrawer.set('icons')" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-amber">&#x2605;</div>Icons <span class="arrow">&#x203A;</span></button>
              <button (mousedown)="startElementDrag($event, 'chart', 'Chart', {w:240,h:160})" class="insert-btn"><div class="insert-icon pb-bg-slate-50 pb-text-primary">&#x2587;</div>Charts</button>
              <button (mousedown)="startElementDrag($event, 'line', 'Line')" class="insert-btn"><div class="insert-icon pb-bg-slate-100 pb-text-slate-500">&#x2500;</div>Line</button>
            </div>
          }
        </div>
      }

      <!-- ═══════ DESIGN MODE ═══════ -->
      @if (state.leftPanelMode() === 'design') {
        <div class="p-3">
          <div class="fw-bold pb-text-primary text-uppercase  mb-2">Page Background</div>
          <div class="pb-grid pb-grid-3 gap-2 mb-4">
            <button (click)="activeDrawer.set('watermark')" class="insert-btn-lg">
              <div class="w-100  pb-rounded-lg pb-bg-slate-50 d-flex align-items-center justify-content-center pb-transition">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9l6 6"/><path d="M15 9l-6 6"/></svg>
              </div>
              <span class="text-[9px] fw-medium pb-text-slate-600 mt-1">Watermark</span>
              <span class="arrow-sm">&#x203A;</span>
            </button>
            <button (click)="activeDrawer.set('watermark-image')" class="insert-btn-lg">
              <div class="w-100  pb-rounded-lg pb-bg-slate-50 d-flex align-items-center justify-content-center pb-transition">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              </div>
              <span class="text-[9px] fw-medium pb-text-slate-600 mt-1">Watermark Image</span>
              <span class="arrow-sm">&#x203A;</span>
            </button>
            <button (click)="activeDrawer.set('page-color')" class="insert-btn-lg">
              <div class="w-100  pb-rounded-lg pb-bg-slate-50 d-flex align-items-center justify-content-center pb-transition">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="1.5"><path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"/></svg>
              </div>
              <span class="text-[9px] fw-medium pb-text-slate-600 mt-1">Page Color</span>
              <span class="arrow-sm">&#x203A;</span>
            </button>
            <button (click)="activeDrawer.set('page-border')" class="insert-btn-lg">
              <div class="w-100  pb-rounded-lg pb-bg-slate-50 d-flex align-items-center justify-content-center pb-transition">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="6" y="6" width="12" height="12" rx="1" stroke-dasharray="2 2"/></svg>
              </div>
              <span class="text-[9px] fw-medium pb-text-slate-600 mt-1">Page Border</span>
              <span class="arrow-sm">&#x203A;</span>
            </button>
          </div>
          <div class="fw-bold pb-text-purple text-uppercase  mb-2">Sample Designs</div>
          <div class="pb-grid pb-grid-2 gap-2">
            <button (click)="openTemplateGallery.emit()" class="d-flex flex-column align-items-center gap-1.5 py-4 px-2 pb-rounded-xl border pb-border bg-white pb-cursor-pointer text-[9px] pb-text-slate-600 fw-semibold pb-transition">
              <div class="w-8 h-8 pb-rounded-lg pb-bg-slate-50 d-flex align-items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
              </div>
              Templates
            </button>
            <button (click)="openLayoutGallery.emit()" class="d-flex flex-column align-items-center gap-1.5 py-4 px-2 pb-rounded-xl border pb-border bg-white pb-cursor-pointer text-[9px] pb-text-slate-600 fw-semibold pb-transition">
              <div class="w-8 h-8 pb-rounded-lg pb-bg-slate-50 d-flex align-items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" stroke-width="1.5"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
              </div>
              Layouts
            </button>
          </div>
        </div>
      }

      <!-- ═══════ LAYOUT MODE ═══════ -->
      @if (state.leftPanelMode() === 'layout') {
        <div class="p-3">
          <div class="fw-bold pb-text-primary text-uppercase  mb-2">Margins</div>
          @for (preset of marginPresets; track preset.name) {
            <div (click)="applyMarginPreset(preset)" class="p-2.5 mb-1.5 pb-rounded-xl border pb-cursor-pointer pb-transition"
              [class]="isActiveMargin(preset) ? 'pb-border-primary border-2 pb-bg-slate-50 pb-shadow' : 'pb-border bg-white'">
              <div class="d-flex align-items-center justify-content-between">
                <span class="fw-bold" [class.pb-text-primary]="isActiveMargin(preset)">{{ preset.name }}</span>
                @if (isActiveMargin(preset)) {
                  <div class="w-4 h-4 rounded-pill pb-bg-slate-500 d-flex align-items-center justify-center">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                }
              </div>
              <div class="text-[9px] pb-text-slate-400 mt-0.5">Top: {{ preset.top }}cm &nbsp; Right: {{ preset.right }}cm &middot; Bottom: {{ preset.bottom }}cm &nbsp; Left: {{ preset.left }}cm</div>
            </div>
          }
          <div class="mt-2 mb-3">
            <div class="text-[10px] fw-semibold pb-text-slate-600 mb-1.5">Custom margin</div>
            <div class="pb-grid pb-grid-2 gap-2">
              <div class="d-flex align-items-center gap-1"><span class="text-[9px] pb-text-slate-400" style="width:40px">Top:</span><input type="number" [ngModel]="state.pageSettings().margins.top" (ngModelChange)="updateMargin('top', $event)" class="inp flex-grow-1 py-0.5 px-1.5 text-[10px]" /></div>
              <div class="d-flex align-items-center gap-1"><span class="text-[9px] pb-text-slate-400" style="width:40px">Right:</span><input type="number" [ngModel]="state.pageSettings().margins.right" (ngModelChange)="updateMargin('right', $event)" class="inp flex-grow-1 py-0.5 px-1.5 text-[10px]" /></div>
              <div class="d-flex align-items-center gap-1"><span class="text-[9px] pb-text-slate-400" style="width:40px">Bottom:</span><input type="number" [ngModel]="state.pageSettings().margins.bottom" (ngModelChange)="updateMargin('bottom', $event)" class="inp flex-grow-1 py-0.5 px-1.5 text-[10px]" /></div>
              <div class="d-flex align-items-center gap-1"><span class="text-[9px] pb-text-slate-400" style="width:40px">Left:</span><input type="number" [ngModel]="state.pageSettings().margins.left" (ngModelChange)="updateMargin('left', $event)" class="inp flex-grow-1 py-0.5 px-1.5 text-[10px]" /></div>
            </div>
          </div>
          <div class="fw-bold pb-text-purple text-uppercase  mb-2">Orientation</div>
          <div class="d-flex gap-2 mb-3">
            @for (o of ['portrait', 'landscape']; track o) {
              <button (click)="setOrientation(o)" class="d-flex flex-column align-items-center gap-1 flex-grow-1 py-3 pb-rounded-xl border pb-cursor-pointer position-relative pb-transition"
                [class]="state.pageSettings().orientation === o ? 'pb-border-primary border-2 pb-bg-slate-50 pb-shadow' : 'pb-border bg-white'">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" [attr.stroke]="state.pageSettings().orientation === o ? '#2563EB' : '#94A3B8'" stroke-width="1.5">
                  @if (o === 'portrait') { <rect x="6" y="3" width="12" height="18" rx="2"/> } @else { <rect x="3" y="6" width="18" height="12" rx="2"/> }
                </svg>
                <span class="text-[10px] fw-semibold text-capitalize" [class.pb-text-primary]="state.pageSettings().orientation === o">{{ o }}</span>
                @if (state.pageSettings().orientation === o) {
                  <div class="position-absolute top-1 right-1 w-3.5 h-3.5 rounded-pill pb-bg-slate-500 d-flex align-items-center justify-center">
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                }
              </button>
            }
          </div>
          <div class="fw-bold pb-text-emerald text-uppercase  mb-2">Page Size</div>
          <select [ngModel]="state.pageSettings().paperSize" (ngModelChange)="setPaperSize($event)" class="inp w-100 text-[10px]">
            @for (k of paperSizeKeys; track k) { <option [value]="k">{{ k }} ({{ getPaperDimensions(k) }})</option> }
          </select>
        </div>
      }

      <!-- ═══════ DATA MODE ═══════ -->
      @if (state.leftPanelMode() === 'data') {
        <div class="p-3">
          <div class="d-flex gap-1 mb-3 pb-bg-slate-100 pb-rounded-xl p-1">
            <button (click)="activeDataSource = 'generic'" class="flex-grow-1 h-8 pb-rounded-lg d-flex align-items-center justify-content-center border-none pb-cursor-pointer" [class]="activeDataSource === 'generic' ? 'bg-white pb-text-primary pb-shadow' : 'bg-transparent pb-text-slate-400'">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
            </button>
            <button (click)="activeDataSource = 'image'" class="flex-grow-1 h-8 pb-rounded-lg d-flex align-items-center justify-content-center border-none pb-cursor-pointer" [class]="activeDataSource === 'image' ? 'bg-white pb-text-primary pb-shadow' : 'bg-transparent pb-text-slate-400'">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </button>
            <button (click)="activeDataSource = 'qr'" class="flex-grow-1 h-8 pb-rounded-lg d-flex align-items-center justify-content-center border-none pb-cursor-pointer" [class]="activeDataSource === 'qr' ? 'bg-white pb-text-primary pb-shadow' : 'bg-transparent pb-text-slate-400'">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="4" height="4"/></svg>
            </button>
            <button (click)="activeDataSource = 'barcode'" class="flex-grow-1 h-8 pb-rounded-lg d-flex align-items-center justify-content-center border-none pb-cursor-pointer" [class]="activeDataSource === 'barcode' ? 'bg-white pb-text-primary pb-shadow' : 'bg-transparent pb-text-slate-400'">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="2" height="16"/><rect x="7" y="4" width="1" height="16"/><rect x="10" y="4" width="2" height="16"/><rect x="14" y="4" width="1" height="16"/><rect x="17" y="4" width="3" height="16"/></svg>
            </button>
            <button (click)="activeDataSource = 'chart'" class="flex-grow-1 h-8 pb-rounded-lg d-flex align-items-center justify-content-center border-none pb-cursor-pointer" [class]="activeDataSource === 'chart' ? 'bg-white pb-text-primary pb-shadow' : 'bg-transparent pb-text-slate-400'">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            </button>
            <button (click)="activeDataSource = 'table'" class="flex-grow-1 h-8 pb-rounded-lg d-flex align-items-center justify-content-center border-none pb-cursor-pointer" [class]="activeDataSource === 'table' ? 'bg-white pb-text-primary pb-shadow' : 'bg-transparent pb-text-slate-400'">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
            </button>
          </div>
          <select class="inp w-100 text-[10px] mb-3"><option>Business Unit</option><option>Branch</option><option>Department</option></select>
          <div class="fw-bold pb-text-primary text-uppercase  mb-2">Generic Data Set</div>
          <div class="d-flex flex-wrap gap-1.5">
            @for (tag of dataSetTags; track tag) {
              <span class="text-[10px] px-2.5 py-1 rounded-pill border pb-border-primary pb-bg-slate-50 pb-text-primary fw-medium pb-cursor-pointer pb-transition">{{ tag }}</span>
            }
          </div>
        </div>
      }

      <!-- Pages section removed -->
    </div>
  `,
  styles: [`
    .inp {
      padding: 4px 8px; border-radius: 8px; border: 1px solid var(--pb-slate-200);
      background: var(--pb-slate-50); color: var(--pb-slate-800); font-size: 11px; outline: none;
    }
    .insert-btn {
      display: flex; flex-direction: column; align-items: center; gap: 2px;
      padding: 8px 2px; border-radius: 12px; border: 1px solid var(--pb-slate-200);
      background: #fff; cursor: pointer; font-size: 9px; color: var(--pb-slate-600);
      font-weight: 600; position: relative; transition: all 0.15s;
    }
    .insert-btn:hover { border-color: #60A5FA; box-shadow: 0 1px 2px rgba(0,0,0,0.05); background: rgba(239,246,255,0.3); }
    .insert-icon {
      width: 28px; height: 28px; border-radius: 8px; display: flex;
      align-items: center; justify-content: center; font-size: 14px; font-weight: 700;
    }
    .arrow { position: absolute; top: 4px; right: 4px; font-size: 8px; color: var(--pb-slate-300); }
    .insert-btn-lg {
      display: flex; flex-direction: column; align-items: center; gap: 0;
      padding: 8px 4px; border-radius: 12px; border: 1px solid var(--pb-slate-200);
      background: #fff; cursor: pointer; text-align: center; position: relative;
      transition: all 0.15s;
    }
    .insert-btn-lg:hover { border-color: #60A5FA; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
    .arrow-sm { position: absolute; top: 4px; right: 4px; font-size: 8px; color: var(--pb-slate-300); }
    .drawer-item {
      display: flex; flex-direction: column; align-items: center;
      padding: 6px 4px; border-radius: 12px; border: 1px solid transparent; cursor: pointer;
      transition: all 0.15s;
    }
    .drawer-item:hover { border-color: #BFDBFE; background: rgba(239,246,255,0.5); }
    .drawer-item-wide {
      display: flex; flex-direction: column; align-items: center;
      padding: 8px; border-radius: 12px; border: 1px solid var(--pb-slate-200);
      background: #fff; cursor: pointer; transition: all 0.15s;
    }
    .drawer-item-wide:hover { border-color: #60A5FA; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
    .animate-slide-in { animation: slideIn 0.2s ease-out; }
    @keyframes slideIn { from { transform: translateX(-100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  `]
})
export class LeftPanelComponent {
  state = inject(CanvasStateService);
  dragDrop = inject(DragDropService);
  openHeaderPanel = output<void>();
  openAssetsPanel = output<void>();
  openTemplateGallery = output<void>();
  openLayoutGallery = output<void>();
  activeDrawer = signal<string | null>(null);
  showSearch = signal(false);
  activeDataSource = 'generic';
  sections = { el: true, gr: true, wr: true, il: true };

  // Fonts list
  fonts = ['Nunito', 'Inter', 'Roboto', 'Poppins', 'Open Sans', 'Montserrat', 'Georgia', 'Arial', 'Courier New'];
  watermarkPosition = 'tile';
  themeColors = ['#FFFFFF','#1E293B','#334155','#DC2626','#EA580C','#F59E0B','#16A34A','#0891B2',
    '#F8FAFC','#475569','#64748B','#F87171','#FB923C','#FBBF24','#4ADE80','#22D3EE',
    '#F1F5F9','#94A3B8','#CBD5E1','#FCA5A5','#FDBA74','#FDE047','#86EFAC','#67E8F9'];
  standardColors = ['#EF4444','#F97316','#EAB308','#22C55E','#06B6D4','#3B82F6','#8B5CF6','#EC4899'];

  // Image settings
  imageUrl = '';

  // QR settings
  qrData = 'https://example.com'; qrSize = 120; qrErrorLevel = 'M'; qrColor = '#000000'; qrBg = '#FFFFFF';
  qrMiniCells = Array.from({ length: 25 });
  qrMiniPattern = [0,1,2,3,4,5,9,10,14,15,19,20,21,22,23,24,6,12,18,8,16];
  qrTemplates = [
    { label: 'Classic', bg: '#FFFFFF', fg: '#000000', dotRound: false },
    { label: 'Blue', bg: '#EFF6FF', fg: '#2563EB', dotRound: false },
    { label: 'Red', bg: '#FFF1F2', fg: '#DC2626', dotRound: false },
    { label: 'Green', bg: '#F0FDF4', fg: '#059669', dotRound: false },
    { label: 'Purple', bg: '#FAF5FF', fg: '#7C3AED', dotRound: true },
    { label: 'Orange', bg: '#FFF7ED', fg: '#EA580C', dotRound: true },
    { label: 'Dark', bg: '#1E293B', fg: '#F8FAFC', dotRound: false },
    { label: 'Pink', bg: '#FDF2F8', fg: '#DB2777', dotRound: true },
    { label: 'Teal', bg: '#F0FDFA', fg: '#0D9488', dotRound: false },
    { label: 'Indigo', bg: '#EEF2FF', fg: '#4F46E5', dotRound: true },
    { label: 'Amber', bg: '#FFFBEB', fg: '#D97706', dotRound: false },
    { label: 'Slate', bg: '#F8FAFC', fg: '#475569', dotRound: true },
  ];
  // Barcode settings
  barcodeType = 'CODE128'; barcodeValue = '123456789'; barcodeW = 120; barcodeH = 60; barcodeShowText = true;
  // Watermark settings
  watermarkText = 'CONFIDENTIAL'; watermarkSize = 48; watermarkRotation = -30; watermarkColor = '#000000'; watermarkOpacity = 10;
  // Watermark image
  wmFileName = '';
  wmImageUrl = '';
  wmImageData = '';
  wmOpacity = 100;
  wmRotation = 0;
  // Page color
  selectedPageColor = '#FFFFFF';

  configFields = [
    { label: 'Transaction type', key: 'transactionType' as const, options: ['Invoice', 'Receipt', 'Quotation', 'Purchase Order', 'Credit Note'] },
    { label: 'Sub Transaction', key: 'subTransaction' as const, options: ['Bill of Supply', 'Tax Invoice', 'Estimate', 'Proforma'] },
    { label: 'Process', key: 'process' as const, options: ['Standard', 'Express', 'Custom'] },
  ];

  shapeItems = [
    { label: 'Rectangle', svg: '<rect x="6" y="10" width="28" height="20" rx="2" stroke="#3B82F6" stroke-width="2" fill="none"/>', color: '#3B82F6', overrides: { borderRadius: 0 } },
    { label: 'Rounded', svg: '<rect x="6" y="10" width="28" height="20" rx="8" stroke="#8B5CF6" stroke-width="2" fill="none"/>', color: '#8B5CF6', overrides: { borderRadius: 12 } },
    { label: 'Circle', svg: '<circle cx="20" cy="20" r="12" stroke="#10B981" stroke-width="2" fill="none"/>', color: '#10B981', overrides: { w: 100, h: 100, borderRadius: 50 } },
    { label: 'Ellipse', svg: '<ellipse cx="20" cy="20" rx="16" ry="10" stroke="#F59E0B" stroke-width="2" fill="none"/>', color: '#F59E0B', overrides: { w: 160, h: 100, borderRadius: 50 } },
    { label: 'Diamond', svg: '<polygon points="20,6 34,20 20,34 6,20" stroke="#EF4444" stroke-width="2" fill="none"/>', color: '#EF4444', overrides: {} },
    { label: 'Triangle', svg: '<polygon points="20,6 34,34 6,34" stroke="#EC4899" stroke-width="2" fill="none"/>', color: '#EC4899', overrides: {} },
  ];

  arrowItems = [
    { label: 'Arrow R', svg: '<line x1="6" y1="20" x2="32" y2="20" stroke="#8B5CF6" stroke-width="2"/><polyline points="26,14 32,20 26,26" stroke="#8B5CF6" stroke-width="2" fill="none"/>', color: '#8B5CF6', overrides: { w: 100, h: 3 } },
    { label: 'Arrow L', svg: '<line x1="8" y1="20" x2="34" y2="20" stroke="#8B5CF6" stroke-width="2"/><polyline points="14,14 8,20 14,26" stroke="#8B5CF6" stroke-width="2" fill="none"/>', color: '#8B5CF6', overrides: { w: 100, h: 3 } },
    { label: 'Double', svg: '<line x1="10" y1="20" x2="30" y2="20" stroke="#8B5CF6" stroke-width="2"/><polyline points="14,14 8,20 14,26" stroke="#8B5CF6" stroke-width="2" fill="none"/><polyline points="26,14 32,20 26,26" stroke="#8B5CF6" stroke-width="2" fill="none"/>', color: '#8B5CF6', overrides: { w: 100, h: 3 } },
  ];

  assetItems = [
    { label: 'Company Logo', emoji: '🏢', bg: '#EFF6FF' },
    { label: 'Signature', emoji: '✍️', bg: '#F0FDF4' },
    { label: 'Stamp / Seal', emoji: '🔏', bg: '#FFF7ED' },
    { label: 'Custom Asset', emoji: '📁', bg: '#FAF5FF' },
  ];

  iconGridPopular = [
    { char: '★', name: 'Star' }, { char: '❤', name: 'Heart' }, { char: '✓', name: 'Check' },
    { char: '✕', name: 'Cross' }, { char: '⚡', name: 'Lightning' }, { char: '🔔', name: 'Bell' },
    { char: '📌', name: 'Pin' }, { char: '🔗', name: 'Link' }, { char: '📎', name: 'Clip' },
    { char: '💬', name: 'Chat' },
  ];
  iconGridBusiness = [
    { char: '📄', name: 'Document' }, { char: '📊', name: 'Chart' }, { char: '💰', name: 'Money' },
    { char: '🏦', name: 'Bank' }, { char: '📋', name: 'Clipboard' }, { char: '🧾', name: 'Receipt' },
    { char: '📦', name: 'Package' }, { char: '🚚', name: 'Delivery' }, { char: '🏷️', name: 'Tag' },
    { char: '📈', name: 'Growth' },
  ];
  iconGridArrows = [
    { char: '→', name: 'Right' }, { char: '←', name: 'Left' }, { char: '↑', name: 'Up' },
    { char: '↓', name: 'Down' }, { char: '↗', name: 'Up-Right' }, { char: '↘', name: 'Down-Right' },
    { char: '⇒', name: 'Double Right' }, { char: '⇐', name: 'Double Left' },
    { char: '↻', name: 'Rotate' }, { char: '⟳', name: 'Refresh' },
  ];

  headerTemplates = [
    { label: 'Company Name', sub: 'GSTIN: XXXXX', bg: 'linear-gradient(90deg,#2563EB,#3B82F6)', desc: 'Blue gradient header with company info' },
    { label: 'Business Header', sub: 'Invoice', bg: 'linear-gradient(90deg,#7C3AED,#A78BFA)', desc: 'Purple gradient with document type' },
    { label: 'Minimal Header', sub: '', bg: '#1E293B', desc: 'Dark minimal header bar' },
    { label: 'Accent Header', sub: 'Ref #', bg: 'linear-gradient(90deg,#059669,#34D399)', desc: 'Green accent with reference number' },
  ];

  footerTemplates = [
    { label: 'Terms & Conditions | Authorized Signatory', bg: '#F8FAFC', desc: 'Standard terms footer' },
    { label: 'Page {n} of {total} | Company Name', bg: '#F1F5F9', desc: 'Page number footer' },
    { label: 'Thank you for your business!', bg: '#EFF6FF', desc: 'Thank you message footer' },
  ];

  pageColors = ['#FFFFFF','#F8FAFC','#FFF7ED','#FFFBEB','#F0FDF4','#EFF6FF','#FAF5FF','#FFF1F2','#F1F5F9','#E2E8F0','#000000','#1E293B'];

  marginPresets = [
    { name: 'Normal', top: 2, right: 2, bottom: 2, left: 2 },
    { name: 'Narrow', top: 1.2, right: 1.2, bottom: 1.2, left: 1.2 },
    { name: 'Moderate', top: 2.54, right: 1.91, bottom: 2.54, left: 1.91 },
  ];
  paperSizeKeys = Object.keys(PAPER_SIZES);
  dataSetTags = ['LocationID', 'ClientID', 'Name', 'MastervalueID', 'Shortname', 'Logo', 'Email', 'Address', 'Mobile number'];

  drawerTitle(): string {
    const map: Record<string, string> = {
      text: 'Insert / Text', shapes: 'Insert / Shapes', image: 'Insert / Image', qr: 'Insert / QR Code', barcode: 'Insert / Barcode',
      assets: 'Assets Library', icons: 'Insert / Icons', headers: 'Header Templates', footers: 'Footer Templates',
      watermark: 'Design / Watermark Text', 'watermark-image': 'Design / Watermark Image', 'page-color': 'Design / Page Color', 'page-border': 'Design / Page Border',
    };
    return map[this.activeDrawer() || ''] || '';
  }

  getModeTitle(): string {
    const map: Record<string, string> = { insert: 'Insert', design: 'Design', layout: 'Layout', data: 'Data' };
    return map[this.state.leftPanelMode()] || 'Insert';
  }

  pageNumbers(): number[] { return Array.from({ length: this.state.totalPages() }, (_, i) => i + 1); }
  updateConfig(key: string, value: string): void { this.state.config.update(c => ({ ...c, [key]: value })); }

  startElementDrag(event: MouseEvent, type: string, label: string, overrides?: any): void {
    event.preventDefault();
    this.dragDrop.startDrag({ type: type as any, label, overrides }, event);
  }

  applyWatermark(): void {
    this.state.watermark.set({
      text: this.watermarkText,
      fontSize: this.watermarkSize,
      color: this.watermarkColor,
      opacity: this.watermarkOpacity / 100,
      rotation: this.watermarkRotation,
      position: this.watermarkPosition,
    });
    this.activeDrawer.set(null);
    // Show toast
    import('../../core/services/toast.service').then(() => {});
  }

  onWmFileDrop(e: DragEvent): void {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      this.wmFileName = file.name;
      const reader = new FileReader();
      reader.onload = () => { this.wmImageData = reader.result as string; };
      reader.readAsDataURL(file);
    }
  }

  onWmFileSelected(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      this.wmFileName = file.name;
      const reader = new FileReader();
      reader.onload = () => { this.wmImageData = reader.result as string; };
      reader.readAsDataURL(file);
    }
  }

  applyWatermarkImage(): void {
    const imgSrc = this.wmImageData || this.wmImageUrl;
    if (!imgSrc) return;
    // Add image element as watermark overlay
    this.state.addElement('image', {
      x: this.state.contentArea().x,
      y: this.state.contentArea().y,
      w: this.state.contentArea().w,
      h: this.state.contentArea().h,
      opacity: this.wmOpacity / 100,
      rotation: this.wmRotation,
      text: imgSrc,
      link: imgSrc,
    });
    this.activeDrawer.set(null);
  }

  applyPageColor(): void {
    this.state.pageBackground.set(this.selectedPageColor);
    this.activeDrawer.set(null);
  }

  addTextType(type: string): void {
    const overrides: any = {};
    if (type === 'heading') { overrides.fontSize = 24; overrides.fontWeight = 'Bold'; overrides.text = 'Heading'; overrides.h = 40; }
    else if (type === 'textbox') { overrides.text = 'Type Text here..'; }
    else if (type === 'paragraph') { overrides.text = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'; overrides.h = 60; overrides.w = 250; }
    this.state.addElement('text', overrides);
    this.activeDrawer.set(null);
  }

  addFromDrawer(type: string): void {
    this.state.addElement(type as any);
  }

  addShape(shape: any): void {
    this.state.addElement('shape', { color: shape.color, ...shape.overrides });
    this.activeDrawer.set(null);
  }

  startShapeDrag(event: MouseEvent, shape: any): void {
    event.preventDefault();
    this.dragDrop.startDrag({ type: 'shape', label: shape.label, overrides: { color: shape.color, ...shape.overrides } }, event);
    this.activeDrawer.set(null);
  }

  onFileDrop(e: DragEvent): void {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      this.state.addElement('image', { text: file.name });
      this.activeDrawer.set(null);
    }
  }

  onFileSelected(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      this.state.addElement('image', { text: file.name });
      this.activeDrawer.set(null);
    }
  }

  insertImageFromUrl(): void {
    if (this.imageUrl.trim()) {
      this.state.addElement('image', { text: this.imageUrl, link: this.imageUrl });
      this.imageUrl = '';
      this.activeDrawer.set(null);
    }
  }

  insertQrTemplate(tpl: any): void {
    this.state.addElement('qr', { w: this.qrSize, h: this.qrSize, color: tpl.fg, bgColor: tpl.bg });
    this.activeDrawer.set(null);
  }

  insertQr(): void {
    this.state.addElement('qr', { w: this.qrSize, h: this.qrSize });
    this.activeDrawer.set(null);
  }

  insertBarcode(): void {
    this.state.addElement('barcode', { w: this.barcodeW, h: this.barcodeH });
    this.activeDrawer.set(null);
  }

  addIcon(char: string): void {
    this.state.addElement('icon', { w: 50, h: 50, text: char });
    this.activeDrawer.set(null);
  }

  addHeaderTemplate(h: any): void {
    const ca = this.state.contentArea();
    this.state.addElement('header', { w: ca.w, h: 50, x: ca.x, y: ca.y });
    this.activeDrawer.set(null);
  }

  addFooterTemplate(f: any): void {
    const ca = this.state.contentArea();
    this.state.addElement('footer', { w: ca.w, h: 40, x: ca.x, y: ca.y + ca.h - 40 });
    this.activeDrawer.set(null);
  }

  isActiveMargin(preset: any): boolean {
    const m = this.state.pageSettings().margins;
    return m.top === preset.top * 10 && m.right === preset.right * 10 && m.bottom === preset.bottom * 10 && m.left === preset.left * 10;
  }

  applyMarginPreset(preset: any): void {
    this.state.pageSettings.update(ps => ({ ...ps, margins: { top: preset.top * 10, right: preset.right * 10, bottom: preset.bottom * 10, left: preset.left * 10 } }));
  }

  updateMargin(side: string, value: number): void {
    this.state.pageSettings.update(ps => ({ ...ps, margins: { ...ps.margins, [side]: value } }));
  }

  setOrientation(o: string): void { this.state.pageSettings.update(ps => ({ ...ps, orientation: o as any })); }
  setPaperSize(size: string): void { this.state.pageSettings.update(ps => ({ ...ps, paperSize: size })); }
  getPaperDimensions(key: string): string {
    const dims = PAPER_SIZES[key];
    return dims ? `${Math.round(dims[0] * 0.3528)} x ${Math.round(dims[1] * 0.3528)} mm` : '';
  }
}
