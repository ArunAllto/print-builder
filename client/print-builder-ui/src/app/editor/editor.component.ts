import { Component, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CanvasStateService } from '../core/services/canvas-state.service';
import { ToastService } from '../core/services/toast.service';
import { DragDropService } from '../core/services/drag-drop.service';
import { ToolbarComponent } from './toolbar/toolbar.component';
import { LeftPanelComponent } from './left-panel/left-panel.component';
import { CanvasComponent } from './canvas/canvas.component';
import { RightPanelComponent } from './right-panel/right-panel.component';
import { PreviewModalComponent } from './modals/preview-modal.component';
import { PrintSettingsModalComponent } from './modals/print-settings-modal.component';
import { PageSetupModalComponent } from './modals/page-setup-modal.component';
import { TableSettingsModalComponent } from './modals/table-settings-modal.component';
import { QrSettingsPanelComponent } from './modals/qr-settings-panel.component';
import { HeaderTemplatePanelComponent } from './modals/header-template-panel.component';
import { AssetsPanelComponent } from './modals/assets-panel.component';
import { TemplateGalleryPanelComponent } from './modals/template-gallery-panel.component';

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [
    CommonModule, ToolbarComponent, LeftPanelComponent,
    CanvasComponent, RightPanelComponent,
    PreviewModalComponent, PrintSettingsModalComponent, PageSetupModalComponent,
    TableSettingsModalComponent,
    QrSettingsPanelComponent,
    HeaderTemplatePanelComponent,
    AssetsPanelComponent,
    TemplateGalleryPanelComponent,
  ],
  template: `
    <div class="d-flex flex-column overflow-hidden pb-text-xs" style="height: 100vh; background: var(--pb-slate-100); font-family: 'Inter', sans-serif; color: var(--pb-slate-800);">
      <!-- Toast -->
      @if (toast.message()) {
        <div class="pb-toast">
          {{ toast.message() }}
        </div>
      }

      <!-- Toolbar -->
      <app-toolbar
        (goHome)="goHome()"
        (showPreview)="showPreview = true"
        (showPrint)="showPrint = true"
        (showPageSetup)="showPageSetup = true"
        (saveTemplate)="onSave()"
      />

      <!-- Main area -->
      <div class="d-flex flex-grow-1 overflow-hidden" style="min-height: 0;">
        <app-left-panel (openHeaderPanel)="showHeaderPanel = true" (openAssetsPanel)="showAssetsPanel = true" (openTemplateGallery)="showTemplateGallery = true" (openLayoutGallery)="showLayoutGallery = true" />
        <app-canvas />
        <app-right-panel (openTableSettings)="openTableSettings($event)" (openQrSettings)="openQrSettings($event)" />
      </div>

      <!-- Status bar (full width) -->
      <div class="d-flex align-items-center px-3 gap-3 flex-shrink-0" style="height: 24px; background: var(--pb-slate-50); border-top: 1px solid var(--pb-slate-200); font-size: 9px; color: var(--pb-slate-400);">
        <span class="fw-semibold" style="color: var(--pb-slate-600);">{{ state.zoom() }}%</span>
        <span>Ctrl+Scroll = Zoom</span>
        <span>Space+Drag = Move/Pan</span>
        <span>Drag Ruler = Guides</span>
        <span>DblClick Guide = Remove</span>
        <span class="ms-auto fw-semibold">Page {{ state.currentPage() }}/{{ state.totalPages() }}</span>
      </div>

      <!-- Drag ghost following cursor -->
      @if (dragDrop.dragging()) {
        <div class="position-fixed d-flex align-items-center justify-content-center" style="pointer-events: none; z-index: 9998; width: 120px; height: 50px; background: rgba(63,124,254,0.15); border: 2px dashed #3F7CFE; border-radius: 8px; backdrop-filter: blur(2px);"
          [style.left.px]="dragDrop.ghostPos().x - 60"
          [style.top.px]="dragDrop.ghostPos().y - 25">
          <span class="fw-bold" style="font-size: 11px; color: #3F7CFE;">{{ dragDrop.dragging()!.label }}</span>
        </div>
      }

      <!-- Modals -->
      @if (showPreview) {
        <app-preview-modal (close)="showPreview = false" (print)="showPreview = false; showPrint = true" />
      }
      @if (showPrint) {
        <app-print-settings-modal (close)="showPrint = false" />
      }
      @if (showPageSetup) {
        <app-page-setup-modal (close)="showPageSetup = false" />
      }
      @if (tableSettingsId !== null) {
        <app-table-settings-modal [elementId]="tableSettingsId" (close)="tableSettingsId = null" />
      }
      @if (qrSettingsId !== null) {
        <app-qr-settings-panel [elementId]="qrSettingsId" (close)="qrSettingsId = null" />
      }
      @if (showHeaderPanel) {
        <app-header-template-panel (close)="showHeaderPanel = false" />
      }
      @if (showAssetsPanel) {
        <app-assets-panel (close)="showAssetsPanel = false" />
      }
      @if (showTemplateGallery) {
        <app-template-gallery-panel mode="template" (close)="showTemplateGallery = false" />
      }
      @if (showLayoutGallery) {
        <app-template-gallery-panel mode="layout" (close)="showLayoutGallery = false" />
      }
    </div>
  `,
})
export class EditorComponent {
  private router = inject(Router);
  state = inject(CanvasStateService);
  toast = inject(ToastService);
  dragDrop = inject(DragDropService);

  showPreview = false;
  showPrint = false;
  showPageSetup = false;
  tableSettingsId: number | null = null;
  qrSettingsId: number | null = null;
  showHeaderPanel = false;
  showAssetsPanel = false;
  showTemplateGallery = false;
  showLayoutGallery = false;

  @HostListener('document:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    if (this.state.editingElementId() || this.state.editingCell()) return;

    if (e.key === 'Delete' && this.state.selectedElementId()) {
      this.state.removeElement(this.state.selectedElementId()!);
      e.preventDefault();
    }
    if (e.ctrlKey && e.key === 'z') { this.state.undo(); e.preventDefault(); }
    if (e.ctrlKey && e.key === 'y') { this.state.redo(); e.preventDefault(); }
    if (e.ctrlKey && e.key === 'd' && this.state.selectedElementId()) {
      this.state.duplicateElement(this.state.selectedElementId()!);
      e.preventDefault();
    }
    if (e.key === 'Escape') { this.state.deselectAll(); }
  }

  goHome(): void {
    this.router.navigate(['/']);
  }

  onSave(): void {
    this.toast.show('Template saved!');
  }

  openTableSettings(id: number): void {
    this.tableSettingsId = id;
  }

  openQrSettings(id: number): void {
    this.qrSettingsId = id;
  }
}
