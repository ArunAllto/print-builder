export type ElementType =
  | 'text' | 'image' | 'qr' | 'barcode'
  | 'table' | 'totals' | 'columns'
  | 'header' | 'footer' | 'block'
  | 'icon' | 'chart' | 'line' | 'shape';

export interface TableData {
  headers: string[];
  rows: string[][];
}

export interface TemplateElement {
  id: number;
  type: ElementType;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  bgColor: string;
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  align: 'left' | 'center' | 'right' | 'justify';
  opacity: number;
  rotation: number;
  borderRadius: number;
  locked: boolean;
  visible: boolean;
  lineHeight: string;
  letterSpacing: number;
  textTransform: 'none' | 'capitalize' | 'lowercase' | 'uppercase';
  tableData?: TableData;
  link?: string;
}

export function createDefaultElement(type: ElementType, overrides: Partial<TemplateElement> = {}): Omit<TemplateElement, 'id'> {
  const defaults: Record<ElementType, Partial<TemplateElement>> = {
    text: { w: 180, h: 36, text: 'Type Text here..' },
    image: { w: 180, h: 120 },
    qr: { w: 120, h: 120 },
    barcode: { w: 120, h: 60 },
    table: { w: 180, h: 140, tableData: { headers: ['Header 1', 'Header 2', 'Header 3'], rows: [['', '', ''], ['', '', '']] } },
    totals: { w: 260, h: 140, tableData: { headers: ['Description', 'Rate', 'Amount'], rows: [['', '', ''], ['', '', '']] } },
    columns: { w: 300, h: 100 },
    header: { w: 500, h: 50, x: 20, y: 20 },
    footer: { w: 500, h: 40, x: 20, y: 700 },
    block: { w: 200, h: 120 },
    icon: { w: 50, h: 50 },
    chart: { w: 240, h: 160 },
    line: { w: 200, h: 3 },
    shape: { w: 180, h: 120 },
  };

  return {
    type,
    x: 60 + Math.random() * 80,
    y: 80 + Math.random() * 60,
    w: 180,
    h: 120,
    color: '#2563EB',
    bgColor: 'transparent',
    text: '',
    fontSize: 14,
    fontFamily: 'Nunito',
    fontWeight: 'Medium',
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    align: 'left',
    opacity: 1,
    rotation: 0,
    borderRadius: 0,
    lineHeight: 'auto',
    letterSpacing: 0,
    textTransform: 'none',
    locked: false,
    visible: true,
    ...defaults[type],
    ...overrides,
  };
}
