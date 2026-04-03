import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CanvasStateService } from '../../core/services/canvas-state.service';

@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="d-flex align-items-center justify-content-between px-2 bg-white border-bottom flex-shrink-0" style="border-color: var(--pb-slate-200); height: 44px;">
      <!-- Left: Home + Template Name -->
      <div class="d-flex align-items-center gap-2">
        <button (click)="goHome.emit()" class="d-flex align-items-center justify-content-center text-white border-0 pb-cursor-pointer" style="width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #3F7CFE, #6596FE);">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </button>
        <!-- Template name -->
        <div class="d-flex align-items-center gap-1 position-relative">
          <span class="fw-bold" style="font-size: 13px; color: var(--pb-slate-700);">Default Text</span>
          <span style="font-size: 9px; color: var(--pb-slate-400);">Tabular Report | Draft</span>
          <span class="fw-bold rounded-pill" style="font-size: 8px; padding: 1px 6px; background: #DCFCE7; color: #16A34A;">Template</span>
          <!-- Context menu button -->
          <button (click)="showContextMenu = !showContextMenu" class="d-flex align-items-center justify-content-center border-0 bg-transparent pb-cursor-pointer" style="width: 24px; height: 24px; color: var(--pb-slate-400);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
          </button>
          <!-- Dropdown menu -->
          @if (showContextMenu) {
            <div class="position-absolute bg-white rounded-3 shadow-lg border py-1" style="top: 100%; right: 0; z-index: 100; min-width: 160px; margin-top: 4px; border-color: var(--pb-slate-200);">
              @for (item of contextMenuItems; track item.label) {
                <button (click)="onContextAction(item.action); showContextMenu = false" class="d-flex align-items-center gap-2 w-100 border-0 bg-transparent px-3 py-2 pb-cursor-pointer" style="font-size: 12px; color: var(--pb-slate-600);"
                  onmouseenter="this.style.background='#F8FAFC'" onmouseleave="this.style.background='transparent'">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" [innerHTML]="item.icon"></svg>
                  {{ item.label }}
                </button>
              }
            </div>
          }
        </div>
      </div>

      <!-- Center: Panel Mode Tabs -->
      <div class="d-flex align-items-center gap-1 rounded-3 p-1" style="background: var(--pb-slate-100);">
        <!-- Insert tab -->
        <button (click)="state.leftPanelMode.set('insert')"
          class="d-flex align-items-center justify-content-center border-0 pb-cursor-pointer pb-transition"
          [style.background]="state.leftPanelMode() === 'insert' ? '#3F7CFE' : 'transparent'"
          [style.color]="state.leftPanelMode() === 'insert' ? '#fff' : 'var(--pb-slate-400)'"
          [style.box-shadow]="state.leftPanelMode() === 'insert' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'"
          style="width: 36px; height: 36px; border-radius: 8px;"
          title="Insert">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </button>
        <!-- Design tab -->
        <button (click)="state.leftPanelMode.set('design')"
          class="d-flex align-items-center justify-content-center border-0 pb-cursor-pointer pb-transition"
          [style.background]="state.leftPanelMode() === 'design' ? '#3F7CFE' : 'transparent'"
          [style.color]="state.leftPanelMode() === 'design' ? '#fff' : 'var(--pb-slate-400)'"
          [style.box-shadow]="state.leftPanelMode() === 'design' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'"
          style="width: 36px; height: 36px; border-radius: 8px;"
          title="Design">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
          </svg>
        </button>
        <!-- Layout tab -->
        <button (click)="state.leftPanelMode.set('layout')"
          class="d-flex align-items-center justify-content-center border-0 pb-cursor-pointer pb-transition"
          [style.background]="state.leftPanelMode() === 'layout' ? '#3F7CFE' : 'transparent'"
          [style.color]="state.leftPanelMode() === 'layout' ? '#fff' : 'var(--pb-slate-400)'"
          [style.box-shadow]="state.leftPanelMode() === 'layout' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'"
          style="width: 36px; height: 36px; border-radius: 8px;"
          title="Layout">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <line x1="3" y1="9" x2="21" y2="9"/>
            <line x1="9" y1="21" x2="9" y2="9"/>
          </svg>
        </button>
        <!-- Data tab -->
        <button (click)="state.leftPanelMode.set('data')"
          class="d-flex align-items-center justify-content-center border-0 pb-cursor-pointer pb-transition"
          [style.background]="state.leftPanelMode() === 'data' ? '#3F7CFE' : 'transparent'"
          [style.color]="state.leftPanelMode() === 'data' ? '#fff' : 'var(--pb-slate-400)'"
          [style.box-shadow]="state.leftPanelMode() === 'data' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'"
          style="width: 36px; height: 36px; border-radius: 8px;"
          title="Data">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <ellipse cx="12" cy="5" rx="9" ry="3"/>
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
          </svg>
        </button>
      </div>

      <!-- Right: Tools + Zoom + Actions -->
      <div class="d-flex align-items-center gap-1">
        <!-- Cursor tool -->
        <button (click)="state.activeTool.set('cursor')" class="tb-btn" [class.active-tool]="state.activeTool() === 'cursor'" title="Select">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M4 4l7.07 17 2.51-7.39L21 11.07z"/>
          </svg>
        </button>
        <!-- Hand tool -->
        <button (click)="state.activeTool.set('hand')" class="tb-btn" [class.active-tool]="state.activeTool() === 'hand'" title="Pan">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M18 11V6a2 2 0 00-4 0v5"/><path d="M14 10V4a2 2 0 00-4 0v7"/><path d="M10 11V6a2 2 0 00-4 0v8"/><path d="M18 11a2 2 0 014 0v3a8 8 0 01-8 8h-2c-2.76 0-3.5-2-5-3l-1.5-1.5"/>
          </svg>
        </button>
        <!-- Copy tool -->
        <button (click)="state.activeTool.set('copy')" class="tb-btn" [class.active-tool]="state.activeTool() === 'copy'" title="Copy">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
          </svg>
        </button>
        <div style="width: 1px; height: 20px; background: var(--pb-slate-200); margin: 0 2px;"></div>
        <!-- Undo -->
        <button (click)="state.undo()" class="tb-btn" [style.color]="!state.canUndo() ? 'var(--pb-slate-300)' : 'var(--pb-slate-500)'" title="Undo (Ctrl+Z)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
          </svg>
        </button>
        <!-- Redo -->
        <button (click)="state.redo()" class="tb-btn" [style.color]="!state.canRedo() ? 'var(--pb-slate-300)' : 'var(--pb-slate-500)'" title="Redo (Ctrl+Y)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.13-9.36L23 10"/>
          </svg>
        </button>
        <div style="width: 1px; height: 20px; background: var(--pb-slate-200); margin: 0 2px;"></div>
        <!-- Zoom In -->
        <button (click)="zoomIn()" class="tb-btn" title="Zoom In">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </button>
        <span class="fw-semibold text-center pb-border rounded" style="font-size: 11px; color: var(--pb-slate-600); min-width: 40px; background: var(--pb-slate-50); padding: 2px 6px;">{{ state.zoom() }}%</span>
        <!-- Zoom Out -->
        <button (click)="zoomOut()" class="tb-btn" title="Zoom Out">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </button>
        <div style="width: 1px; height: 20px; background: var(--pb-slate-200); margin: 0 2px;"></div>
        <!-- Preview -->
        <button (click)="showPreview.emit()" class="tb-btn" title="Preview">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
          </svg>
        </button>
        <!-- Page Setup -->
        <button (click)="showPageSetup.emit()" class="tb-btn" title="Page Setup">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4"/>
          </svg>
        </button>
        <!-- Save Template -->
        <button (click)="saveTemplate.emit()" class="pb-btn-primary text-nowrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
          Save Template
        </button>
      </div>
    </div>
  `,
  styles: [`
    .tb-btn {
      width: 28px; height: 28px; border-radius: 4px; border: none;
      background: transparent; color: var(--pb-slate-500);
      cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0;
    }
    .tb-btn:hover { background: var(--pb-slate-100); }
    .active-tool { background: #EEF2FF; color: #2563EB; border: 1px solid #C7D2FE; }
  `]
})
export class ToolbarComponent {
  state = inject(CanvasStateService);
  goHome = output<void>();
  showPreview = output<void>();
  showPrint = output<void>();
  showPageSetup = output<void>();
  saveTemplate = output<void>();

  showContextMenu = false;

  contextMenuItems = [
    { label: 'Export', action: 'export', icon: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>' },
    { label: 'Save', action: 'save', icon: '<path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/>' },
    { label: 'Rename', action: 'rename', icon: '<path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>' },
    { label: 'Favourite', action: 'favourite', icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
    { label: 'Duplicate', action: 'duplicate', icon: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>' },
    { label: 'Clear all', action: 'clearall', icon: '<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>' },
    { label: 'More info', action: 'info', icon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>' },
    { label: 'Delete', action: 'delete', icon: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>' },
  ];

  onContextAction(action: string): void {
    if (action === 'save') this.saveTemplate.emit();
    if (action === 'export') this.showPreview.emit();
  }

  zoomIn(): void { this.state.zoom.update(z => Math.min(200, z + 10)); }
  zoomOut(): void { this.state.zoom.update(z => Math.max(25, z - 10)); }
}
