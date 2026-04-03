import { Injectable, signal, computed } from '@angular/core';
import { TemplateElement, ElementType, createDefaultElement } from '../models/element.model';
import { PageSettings, TemplatePage, TemplateConfig, PAPER_SIZES, DEFAULT_PAGE_SETTINGS } from '../models/template.model';

@Injectable({ providedIn: 'root' })
export class CanvasStateService {
  // Element state
  private nextId = 1;
  pages = signal<TemplatePage[]>([{ elements: [] }]);
  currentPageIndex = signal(0);
  selectedElementId = signal<number | null>(null);
  editingElementId = signal<number | null>(null);
  editingCell = signal<string | null>(null);

  // Tool state
  activeTool = signal<'cursor' | 'hand' | 'copy'>('cursor');
  zoom = signal(100);

  // Guides
  guides = signal<{ axis: 'h' | 'v'; position: number }[]>([]);

  // Watermark
  watermark = signal<{ text: string; fontSize: number; color: string; opacity: number; rotation: number; position: string } | null>(null);

  // Page background
  pageBackground = signal<string>('#FFFFFF');

  // Page border
  pageBorder = signal<{ style: string; color: string; width: number } | null>(null);

  // Canvas settings
  pageSettings = signal<PageSettings>({ ...DEFAULT_PAGE_SETTINGS });
  showGrid = signal(false);
  showRulers = signal(true);
  showGuides = signal(true);
  snapEnabled = signal(true);
  unit = signal<'mm' | 'px' | 'in' | 'cm'>('mm');

  // Config
  config = signal<TemplateConfig>({ transactionType: '', subTransaction: '', process: '' });

  // UI state
  leftPanelMode = signal<'insert' | 'design' | 'layout' | 'data'>('insert');
  rightPanelTab = signal<'props' | 'layers'>('props');
  searchQuery = signal('');
  currentPage = signal(1);
  totalPages = signal(1);

  // History
  private history: string[] = ['[]'];
  private historyIndex = 0;
  private maxHistory = 50;

  // Computed
  elements = computed(() => {
    const pg = this.pages()[this.currentPageIndex()];
    return pg ? pg.elements : [];
  });

  selectedElement = computed(() => {
    const id = this.selectedElementId();
    if (id === null) return null;
    return this.elements().find(e => e.id === id) ?? null;
  });

  paperWidth = computed(() => {
    const ps = this.pageSettings();
    const dims = PAPER_SIZES[ps.paperSize] || PAPER_SIZES['A4'];
    return ps.orientation === 'portrait' ? dims[0] : dims[1];
  });

  paperHeight = computed(() => {
    const ps = this.pageSettings();
    const dims = PAPER_SIZES[ps.paperSize] || PAPER_SIZES['A4'];
    return ps.orientation === 'portrait' ? dims[1] : dims[0];
  });

  zoomFactor = computed(() => this.zoom() / 100);

  // Margin in points (1mm = 2.835pt)
  marginInPts = computed(() => {
    const m = this.pageSettings().margins;
    const mmToPt = 2.835;
    return {
      top: m.top * mmToPt,
      right: m.right * mmToPt,
      bottom: m.bottom * mmToPt,
      left: m.left * mmToPt,
    };
  });

  // Content area (inside margins)
  contentArea = computed(() => {
    const m = this.marginInPts();
    return {
      x: m.left,
      y: m.top,
      w: this.paperWidth() - m.left - m.right,
      h: this.paperHeight() - m.top - m.bottom,
    };
  });

  // Actions
  addElement(type: ElementType, overrides: Partial<TemplateElement> = {}): void {
    const defaults = createDefaultElement(type, overrides);
    const el: TemplateElement = { ...defaults, id: this.nextId++ } as TemplateElement;
    // Place within margins if no explicit position
    const ca = this.contentArea();
    if (!overrides.x) el.x = ca.x + Math.random() * Math.max(0, ca.w - el.w) * 0.5;
    if (!overrides.y) el.y = ca.y + Math.random() * Math.max(0, ca.h - el.h) * 0.3;
    const pages = [...this.pages()];
    const pi = this.currentPageIndex();
    pages[pi] = { elements: [...pages[pi].elements, el] };
    this.pages.set(pages);
    this.selectedElementId.set(el.id);
    this.pushHistory();
  }

  updateElement(id: number, props: Partial<TemplateElement>): void {
    this.updateElementsInPlace(id, props);
    this.pushHistory();
  }

  updateElementSilent(id: number, props: Partial<TemplateElement>): void {
    this.updateElementsInPlace(id, props);
  }

  private updateElementsInPlace(id: number, props: Partial<TemplateElement>): void {
    const pages = [...this.pages()];
    const pi = this.currentPageIndex();
    pages[pi] = {
      elements: pages[pi].elements.map(e => e.id === id ? { ...e, ...props } : e)
    };
    this.pages.set(pages);
  }

  removeElement(id: number): void {
    const pages = [...this.pages()];
    const pi = this.currentPageIndex();
    pages[pi] = { elements: pages[pi].elements.filter(e => e.id !== id) };
    this.pages.set(pages);
    this.selectedElementId.set(null);
    this.pushHistory();
  }

  duplicateElement(id: number): void {
    const el = this.elements().find(e => e.id === id);
    if (!el) return;
    const copy: TemplateElement = { ...JSON.parse(JSON.stringify(el)), id: this.nextId++, x: el.x + 15, y: el.y + 15 };
    const pages = [...this.pages()];
    const pi = this.currentPageIndex();
    pages[pi] = { elements: [...pages[pi].elements, copy] };
    this.pages.set(pages);
    this.selectedElementId.set(copy.id);
    this.pushHistory();
  }

  moveLayer(id: number, direction: 'up' | 'down'): void {
    const pages = [...this.pages()];
    const pi = this.currentPageIndex();
    const els = [...pages[pi].elements];
    const i = els.findIndex(e => e.id === id);
    if (i < 0) return;
    const ni = direction === 'up' ? Math.min(i + 1, els.length - 1) : Math.max(i - 1, 0);
    [els[i], els[ni]] = [els[ni], els[i]];
    pages[pi] = { elements: els };
    this.pages.set(pages);
    this.pushHistory();
  }

  selectElement(id: number | null): void {
    this.selectedElementId.set(id);
  }

  deselectAll(): void {
    this.selectedElementId.set(null);
    this.editingElementId.set(null);
    this.editingCell.set(null);
  }

  // Pages
  addPage(): void {
    this.pages.update(p => [...p, { elements: [] }]);
    this.totalPages.update(v => v + 1);
  }

  setPage(index: number): void {
    this.currentPageIndex.set(index);
    this.currentPage.set(index + 1);
    this.selectedElementId.set(null);
  }

  // Table helpers
  addTableRow(id: number): void {
    const el = this.elements().find(e => e.id === id);
    if (!el?.tableData) return;
    const newData = {
      ...el.tableData,
      rows: [...el.tableData.rows, Array(el.tableData.headers.length).fill('')]
    };
    this.updateElement(id, { tableData: newData, h: el.h + 30 });
  }

  addTableCol(id: number): void {
    const el = this.elements().find(e => e.id === id);
    if (!el?.tableData) return;
    const newData = {
      headers: [...el.tableData.headers, `Col ${el.tableData.headers.length + 1}`],
      rows: el.tableData.rows.map(r => [...r, ''])
    };
    this.updateElement(id, { tableData: newData, w: el.w + 80 });
  }

  updateCell(id: number, ri: number, ci: number, value: string): void {
    const el = this.elements().find(e => e.id === id);
    if (!el?.tableData) return;
    const newData = {
      ...el.tableData,
      rows: el.tableData.rows.map((r, i) => i === ri ? r.map((c, j) => j === ci ? value : c) : r)
    };
    this.updateElementSilent(id, { tableData: newData });
  }

  updateHeader(id: number, ci: number, value: string): void {
    const el = this.elements().find(e => e.id === id);
    if (!el?.tableData) return;
    const newData = {
      ...el.tableData,
      headers: el.tableData.headers.map((h, i) => i === ci ? value : h)
    };
    this.updateElementSilent(id, { tableData: newData });
  }

  // History
  pushHistory(): void {
    const state = JSON.stringify(this.pages()[this.currentPageIndex()].elements);
    this.history = this.history.slice(0, this.historyIndex + 1);
    this.history.push(state);
    if (this.history.length > this.maxHistory) this.history.shift();
    this.historyIndex = this.history.length - 1;
  }

  undo(): void {
    if (this.historyIndex <= 0) return;
    this.historyIndex--;
    this.restoreFromHistory();
  }

  redo(): void {
    if (this.historyIndex >= this.history.length - 1) return;
    this.historyIndex++;
    this.restoreFromHistory();
  }

  canUndo = () => this.historyIndex > 0;
  canRedo = () => this.historyIndex < this.history.length - 1;

  private restoreFromHistory(): void {
    const els: TemplateElement[] = JSON.parse(this.history[this.historyIndex]);
    const pages = [...this.pages()];
    pages[this.currentPageIndex()] = { elements: els };
    this.pages.set(pages);
  }

  // Reset
  reset(): void {
    this.pages.set([{ elements: [] }]);
    this.currentPageIndex.set(0);
    this.selectedElementId.set(null);
    this.editingElementId.set(null);
    this.nextId = 1;
    this.history = ['[]'];
    this.historyIndex = 0;
    this.currentPage.set(1);
    this.totalPages.set(1);
    this.pageSettings.set({ ...DEFAULT_PAGE_SETTINGS });
    this.config.set({ transactionType: '', subTransaction: '', process: '' });
  }

  // Serialize for save
  getTemplateData() {
    return {
      pages: this.pages(),
      pageSettings: this.pageSettings(),
      config: this.config()
    };
  }

  loadTemplateData(data: any): void {
    if (data.pages) this.pages.set(data.pages);
    if (data.pageSettings) this.pageSettings.set(data.pageSettings);
    if (data.config) this.config.set(data.config);
    this.totalPages.set(this.pages().length);
    let maxId = 0;
    this.pages().forEach(p => p.elements.forEach(e => { if (e.id > maxId) maxId = e.id; }));
    this.nextId = maxId + 1;
    this.history = [JSON.stringify(this.elements())];
    this.historyIndex = 0;
  }
}
