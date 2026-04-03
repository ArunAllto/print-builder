import { Component, inject, ElementRef, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CanvasStateService } from '../../core/services/canvas-state.service';
import { DragDropService } from '../../core/services/drag-drop.service';
import { ElementWrapperComponent } from '../elements/element-wrapper.component';

@Component({
  selector: 'app-canvas',
  standalone: true,
  imports: [CommonModule, ElementWrapperComponent],
  host: { class: 'flex-grow-1', style: 'display: flex; flex-direction: column; min-width: 0; overflow: hidden;' },
  template: `
    <div class="flex-grow-1 position-relative overflow-hidden" (click)="state.deselectAll()" (wheel)="onWheel($event)">
      <!-- Rulers -->
      @if (state.showRulers()) {
        <!-- Top ruler (drag down = horizontal guide) -->
        <div class="position-absolute top-0 end-0 d-flex align-items-end overflow-hidden user-select-none" style="left: 24px; height: 20px; background: var(--pb-slate-50); border-bottom: 1px solid var(--pb-slate-200); z-index: 5; cursor: row-resize;"
          (mousedown)="startGuideDrag($event, 'h')">
          @for (i of rulerMarks; track i) {
            <div class="position-relative" [style.min-width.px]="50 * state.zoomFactor()">
              <span class="position-absolute" style="font-size: 7px; color: var(--pb-slate-400); bottom: 2px; left: 2px;">{{ (i - 5) * 50 }}</span>
              <div class="position-absolute" style="bottom: 0; left: 0; width: 1px; height: 6px; background: var(--pb-slate-300);"></div>
            </div>
          }
        </div>
        <!-- Left ruler (drag right = vertical guide) -->
        <div class="position-absolute bottom-0 d-flex flex-column overflow-hidden user-select-none" style="top: 20px; left: 0; width: 20px; background: var(--pb-slate-50); border-right: 1px solid var(--pb-slate-200); z-index: 5; cursor: col-resize;"
          (mousedown)="startGuideDrag($event, 'v')">
          @for (i of rulerMarksV; track i) {
            <div class="position-relative" [style.min-height.px]="50 * state.zoomFactor()">
              <span class="position-absolute" style="font-size: 7px; color: var(--pb-slate-400); top: 2px; left: 2px; writing-mode: vertical-lr">{{ i * 50 }}</span>
              <div class="position-absolute" style="top: 0; right: 0; height: 1px; width: 6px; background: var(--pb-slate-300);"></div>
            </div>
          }
        </div>
        <!-- Corner -->
        <div class="position-absolute top-0 start-0" style="width: 20px; height: 20px; background: #EEF2FF; z-index: 6; border-right: 1px solid var(--pb-slate-200); border-bottom: 1px solid var(--pb-slate-200);"></div>
      }

      <!-- Canvas area -->
      <div #scrollContainer class="position-absolute overflow-auto"
        [style.top.px]="state.showRulers() ? 20 : 0"
        [style.left.px]="state.showRulers() ? 20 : 0"
        style="right: 0; bottom: 20px;">

        @if (state.showGrid()) {
          <div class="position-absolute pb-inset-0" style="pointer-events: none;"
            [style.background-image]="'radial-gradient(circle, #CBD5E122 1px, transparent 1px)'"
            [style.background-size]="(20 * state.zoomFactor()) + 'px ' + (20 * state.zoomFactor()) + 'px'"></div>
        }

        <div class="position-relative p-4" style="display: flex; justify-content: center; min-height: 100%;">
          <!-- Paper -->
          <div #canvasRef data-paper="true"
            class="position-relative flex-shrink-0 overflow-hidden"
            style="transition: width 0.15s, height 0.15s;"
            [style.width.px]="state.paperWidth() * state.zoomFactor()"
            [style.height.px]="state.paperHeight() * state.zoomFactor()"
            [style.background]="state.pageBackground()"
            [style.box-shadow]="'0 2px 16px rgba(0,0,0,0.06), 0 0 0 1px #E2E8F0'"
            (click)="$event.stopPropagation()"
            (mousemove)="onMouseMove($event)"
            (mouseup)="onCanvasMouseUp($event)"
            (mouseleave)="onMouseUp()">

            <!-- Saved guide lines -->
            @if (state.showGuides()) {
              @for (g of state.guides(); let idx = $index; track idx) {
                @if (g.axis === 'h') {
                  <div class="position-absolute start-0 end-0" style="z-index: 50;"
                    [style.top.px]="g.position * state.zoomFactor()"
                    style="height: 3px; margin-top: -1.5px; cursor: row-resize;"
                    (mousedown)="startGuideMove($event, idx)"
                    (dblclick)="removeGuide(idx)">
                    <div class="position-absolute start-0 end-0" style="top: 50%; border-top: 1px dashed #EF4444; pointer-events: none;"></div>
                    <div class="position-absolute start-0 guide-label" style="top: 50%; transform: translateY(-50%); background: #EF4444; color: #fff; font-size: 7px; padding: 0 4px; border-radius: 0 4px 4px 0; opacity: 0;">{{ Math.round(g.position) }}</div>
                  </div>
                } @else {
                  <div class="position-absolute top-0 bottom-0" style="z-index: 50;"
                    [style.left.px]="g.position * state.zoomFactor()"
                    style="width: 3px; margin-left: -1.5px; cursor: col-resize;"
                    (mousedown)="startGuideMove($event, idx)"
                    (dblclick)="removeGuide(idx)">
                    <div class="position-absolute top-0 bottom-0" style="left: 50%; border-left: 1px dashed #EF4444; pointer-events: none;"></div>
                    <div class="position-absolute top-0 guide-label" style="left: 50%; background: #EF4444; color: #fff; font-size: 7px; padding: 0 4px; border-radius: 0 0 4px 4px; opacity: 0;">{{ Math.round(g.position) }}</div>
                  </div>
                }
              }
            }

            <!-- Dragging guide preview -->
            @if (draggingGuide()) {
              @if (draggingGuide()!.axis === 'h') {
                <div class="position-absolute start-0 end-0" style="z-index: 60; pointer-events: none;"
                  [style.top.px]="draggingGuide()!.position * state.zoomFactor()"
                  style="border-top: 2px dashed #3B82F6;"></div>
              } @else {
                <div class="position-absolute top-0 bottom-0" style="z-index: 60; pointer-events: none;"
                  [style.left.px]="draggingGuide()!.position * state.zoomFactor()"
                  style="border-left: 2px dashed #3B82F6;"></div>
              }
            }

            <!-- Margin Guides -->
            @if (state.marginInPts().top > 0 || state.marginInPts().left > 0) {
              <!-- Top margin line -->
              <div class="position-absolute start-0 end-0" style="pointer-events: none; z-index: 1; border-bottom: 1px dashed #93C5FD;"
                [style.top.px]="state.marginInPts().top * state.zoomFactor()"></div>
              <!-- Bottom margin line -->
              <div class="position-absolute start-0 end-0" style="pointer-events: none; z-index: 1; border-top: 1px dashed #93C5FD;"
                [style.bottom.px]="state.marginInPts().bottom * state.zoomFactor()"></div>
              <!-- Left margin line -->
              <div class="position-absolute top-0 bottom-0" style="pointer-events: none; z-index: 1; border-right: 1px dashed #93C5FD;"
                [style.left.px]="state.marginInPts().left * state.zoomFactor()"></div>
              <!-- Right margin line -->
              <div class="position-absolute top-0 bottom-0" style="pointer-events: none; z-index: 1; border-left: 1px dashed #93C5FD;"
                [style.right.px]="state.marginInPts().right * state.zoomFactor()"></div>

              <!-- Margin overlay (grey out areas outside margins) -->
              <!-- Top -->
              <div class="position-absolute start-0 end-0 top-0" style="pointer-events: none; z-index: 0; background: rgba(147,197,253,0.06);"
                [style.height.px]="state.marginInPts().top * state.zoomFactor()"></div>
              <!-- Bottom -->
              <div class="position-absolute start-0 end-0 bottom-0" style="pointer-events: none; z-index: 0; background: rgba(147,197,253,0.06);"
                [style.height.px]="state.marginInPts().bottom * state.zoomFactor()"></div>
              <!-- Left -->
              <div class="position-absolute start-0 top-0 bottom-0" style="pointer-events: none; z-index: 0; background: rgba(147,197,253,0.06);"
                [style.width.px]="state.marginInPts().left * state.zoomFactor()"></div>
              <!-- Right -->
              <div class="position-absolute end-0 top-0 bottom-0" style="pointer-events: none; z-index: 0; background: rgba(147,197,253,0.06);"
                [style.width.px]="state.marginInPts().right * state.zoomFactor()"></div>
            }

            <!-- Page Border -->
            @if (state.pageBorder()) {
              <div class="position-absolute" style="pointer-events: none; z-index: 0;"
                [style.inset.px]="5 * state.zoomFactor()"
                [style.border-style]="state.pageBorder()!.style"
                [style.border-color]="state.pageBorder()!.color"
                [style.border-width.px]="state.pageBorder()!.width"></div>
            }

            <!-- Watermark -->
            @if (state.watermark()) {
              <div class="position-absolute d-flex align-items-center justify-content-center" style="inset: 0; pointer-events: none; z-index: 0; overflow: hidden;">
                @if (state.watermark()!.position === 'center') {
                  <div style="white-space: nowrap;"
                    [style.font-size.px]="state.watermark()!.fontSize * state.zoomFactor()"
                    [style.color]="state.watermark()!.color"
                    [style.opacity]="state.watermark()!.opacity"
                    [style.transform]="'rotate(' + state.watermark()!.rotation + 'deg)'">
                    {{ state.watermark()!.text }}
                  </div>
                } @else {
                  <!-- Tile mode -->
                  <div class="position-absolute" style="inset: -50%; display: flex; flex-wrap: wrap; gap: 40px; justify-content: center; align-content: center;"
                    [style.transform]="'rotate(' + state.watermark()!.rotation + 'deg)'"
                    [style.opacity]="state.watermark()!.opacity">
                    @for (i of tiledWatermarks; track i) {
                      <div [style.font-size.px]="state.watermark()!.fontSize * state.zoomFactor() * 0.6"
                        [style.color]="state.watermark()!.color" style="white-space: nowrap;">
                        {{ state.watermark()!.text }}
                      </div>
                    }
                  </div>
                }
              </div>
            }

            <!-- Elements -->
            @for (el of state.elements(); track el.id) {
              <app-element-wrapper
                [element]="el"
                [selected]="el.id === state.selectedElementId()"
                [zoom]="state.zoomFactor()"
                [paperWidth]="state.paperWidth()"
                [paperHeight]="state.paperHeight()"
                [snapGrid]="state.snapEnabled()"
              />
            }

            <!-- Drag ghost indicator -->
            @if (dragDrop.dragging() && dragGhostPos()) {
              <div class="position-absolute" style="pointer-events: none; z-index: 100; border: 2px dashed #3F7CFE; border-radius: 4px; background: rgba(63,124,254,0.08);"
                [style.left.px]="dragGhostPos()!.x * state.zoomFactor()"
                [style.top.px]="dragGhostPos()!.y * state.zoomFactor()"
                [style.width.px]="120 * state.zoomFactor()"
                [style.height.px]="80 * state.zoomFactor()">
                <div class="d-flex align-items-center justify-content-center h-100" style="font-size: 10px; color: #3F7CFE; font-weight: 600;">
                  {{ dragDrop.dragging()!.label }}
                </div>
              </div>
            }

            <!-- Empty state -->
            @if (state.elements().length === 0) {
              <div class="position-absolute pb-inset-0 d-flex flex-column align-items-center justify-content-center gap-1" style="color: var(--pb-slate-300);">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.8"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
                <span class="fw-semibold" style="font-size: 11px; color: var(--pb-slate-400);">Add elements from the left panel</span>
                <span style="font-size: 9px; color: var(--pb-slate-300);">Drag from rulers to create guides &bull; Double-click guide to remove</span>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Status bar removed - moved to editor level -->
    </div>
  `,
  styles: [`
    .guide-label { transition: opacity 0.15s; }
    *:hover > .guide-label { opacity: 1 !important; }
  `]
})
export class CanvasComponent {
  state = inject(CanvasStateService);
  dragDrop = inject(DragDropService);
  @ViewChild('canvasRef') canvasRef!: ElementRef<HTMLDivElement>;
  @ViewChild('scrollContainer') scrollContainer!: ElementRef<HTMLDivElement>;

  mousePos = signal({ x: 0, y: 0 });
  dragGhostPos = signal<{ x: number; y: number } | null>(null);
  draggingGuide = signal<{ axis: 'h' | 'v'; position: number } | null>(null);
  Math = Math;

  tiledWatermarks = Array.from({ length: 30 });
  rulerMarks = Array.from({ length: 50 }, (_, i) => i);
  rulerMarksV = Array.from({ length: 40 }, (_, i) => i);

  private guideDragState: { axis: 'h' | 'v'; existingIndex?: number } | null = null;
  private boundGuideDrag = this.onGuideDrag.bind(this);
  private boundGuideDragEnd = this.onGuideDragEnd.bind(this);

  onWheel(e: WheelEvent): void {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      this.state.zoom.update(z => Math.min(200, Math.max(25, z + (e.deltaY < 0 ? 10 : -10))));
    }
  }

  onMouseMove(e: MouseEvent): void {
    if (!this.canvasRef) return;
    const r = this.canvasRef.nativeElement.getBoundingClientRect();
    const z = this.state.zoomFactor();
    const mx = Math.round((e.clientX - r.left) / z);
    const my = Math.round((e.clientY - r.top) / z);
    this.mousePos.set({ x: mx, y: my });

    // Update drag ghost position when dragging from panel
    if (this.dragDrop.dragging()) {
      this.dragGhostPos.set({ x: mx - 60, y: my - 40 });
    }
  }

  onMouseUp(): void {}

  onCanvasMouseUp(e: MouseEvent): void {
    // Handle drop from panel
    if (this.dragDrop.dragging()) {
      const payload = this.dragDrop.endDrag();
      if (payload && this.canvasRef) {
        const r = this.canvasRef.nativeElement.getBoundingClientRect();
        const z = this.state.zoomFactor();
        const dropX = (e.clientX - r.left) / z;
        const dropY = (e.clientY - r.top) / z;

        // Clamp to content area
        const ca = this.state.contentArea();
        const x = Math.max(ca.x, Math.min(ca.x + ca.w - 100, dropX - 60));
        const y = Math.max(ca.y, Math.min(ca.y + ca.h - 60, dropY - 30));

        this.state.addElement(payload.type, { x, y, ...payload.overrides });
      }
      this.dragGhostPos.set(null);
    }
  }

  // === GUIDE DRAG FROM RULER ===
  startGuideDrag(e: MouseEvent, axis: 'h' | 'v'): void {
    e.preventDefault();
    e.stopPropagation();
    this.guideDragState = { axis };
    this.draggingGuide.set({ axis, position: 0 });
    document.addEventListener('mousemove', this.boundGuideDrag);
    document.addEventListener('mouseup', this.boundGuideDragEnd);
  }

  // === GUIDE MOVE (existing guide) ===
  startGuideMove(e: MouseEvent, index: number): void {
    e.preventDefault();
    e.stopPropagation();
    const guide = this.state.guides()[index];
    this.guideDragState = { axis: guide.axis, existingIndex: index };
    this.draggingGuide.set({ ...guide });
    document.addEventListener('mousemove', this.boundGuideDrag);
    document.addEventListener('mouseup', this.boundGuideDragEnd);
  }

  private onGuideDrag(e: MouseEvent): void {
    if (!this.guideDragState || !this.canvasRef) return;
    const r = this.canvasRef.nativeElement.getBoundingClientRect();
    const z = this.state.zoomFactor();
    let pos: number;
    if (this.guideDragState.axis === 'h') {
      pos = (e.clientY - r.top) / z;
    } else {
      pos = (e.clientX - r.left) / z;
    }
    pos = Math.max(0, pos);
    this.draggingGuide.set({ axis: this.guideDragState.axis, position: pos });
  }

  private onGuideDragEnd(e: MouseEvent): void {
    document.removeEventListener('mousemove', this.boundGuideDrag);
    document.removeEventListener('mouseup', this.boundGuideDragEnd);

    const guide = this.draggingGuide();
    if (guide && this.guideDragState) {
      const maxPos = this.guideDragState.axis === 'h' ? this.state.paperHeight() : this.state.paperWidth();
      if (guide.position > 0 && guide.position < maxPos) {
        if (this.guideDragState.existingIndex !== undefined) {
          // Move existing guide
          this.state.guides.update(gs => gs.map((g, i) => i === this.guideDragState!.existingIndex ? { ...g, position: guide.position } : g));
        } else {
          // Add new guide
          this.state.guides.update(gs => [...gs, { axis: guide.axis, position: guide.position }]);
        }
      } else if (this.guideDragState.existingIndex !== undefined) {
        // Dragged off paper - remove it
        this.removeGuide(this.guideDragState.existingIndex);
      }
    }

    this.guideDragState = null;
    this.draggingGuide.set(null);
  }

  removeGuide(index: number): void {
    this.state.guides.update(gs => gs.filter((_, i) => i !== index));
  }
}
