import { TemplateElement } from './element.model';

export interface PageSettings {
  paperSize: string;
  orientation: 'portrait' | 'landscape';
  margins: { top: number; right: number; bottom: number; left: number };
}

export interface TemplatePage {
  elements: TemplateElement[];
}

export interface TemplateData {
  pages: TemplatePage[];
  pageSettings: PageSettings;
  config: TemplateConfig;
}

export interface TemplateConfig {
  transactionType: string;
  subTransaction: string;
  process: string;
}

export interface SavedTemplate {
  id: string;
  name: string;
  category: string;
  data: TemplateData;
  createdAt: string;
  updatedAt: string;
}

export interface SavedTemplateListItem {
  id: string;
  name: string;
  category: string;
  updatedAt: string;
}

export const PAPER_SIZES: Record<string, [number, number]> = {
  A4: [595, 842],
  A3: [842, 1191],
  A5: [420, 595],
  Letter: [612, 792],
  Legal: [612, 1008],
};

export const FONTS = ['Nunito', 'Inter', 'Roboto', 'Poppins', 'Open Sans', 'Montserrat', 'Georgia', 'Arial', 'Courier New'];
export const FONT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72];
export const FONT_WEIGHTS = ['Light', 'Regular', 'Medium', 'Semi Bold', 'Bold', 'Extra Bold'];
export const COLOR_SWATCHES = ['#2563EB', '#7C3AED', '#DC2626', '#059669', '#EA580C', '#0891B2', '#BE185D', '#4F46E5', '#F59E0B', '#1e293b', '#64748B', '#F1F5F9'];

export const DEFAULT_PAGE_SETTINGS: PageSettings = {
  paperSize: 'A4',
  orientation: 'portrait',
  margins: { top: 10, right: 10, bottom: 10, left: 10 },
};

export interface TemplatePreset {
  name: string;
  category: string;
  icon: string;
  color: string;
}

export const TEMPLATE_PRESETS: TemplatePreset[] = [
  { name: 'Bill of Supply', category: 'Invoice', icon: '🧾', color: '#2563EB' },
  { name: 'Tax Invoice', category: 'Invoice', icon: '📋', color: '#7C3AED' },
  { name: 'Business Card', category: 'Card', icon: '💳', color: '#059669' },
  { name: 'Receipt', category: 'Receipt', icon: '🧾', color: '#DC2626' },
  { name: 'Quotation', category: 'Document', icon: '📄', color: '#EA580C' },
  { name: 'Delivery Challan', category: 'Document', icon: '🚚', color: '#0891B2' },
  { name: 'Credit Note', category: 'Invoice', icon: '💰', color: '#BE185D' },
  { name: 'Purchase Order', category: 'Document', icon: '📦', color: '#4F46E5' },
];
