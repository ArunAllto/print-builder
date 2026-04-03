import { Injectable, signal } from '@angular/core';
import { ElementType } from '../models/element.model';

export interface DragPayload {
  type: ElementType;
  overrides?: any;
  label: string;
}

@Injectable({ providedIn: 'root' })
export class DragDropService {
  dragging = signal<DragPayload | null>(null);
  ghostPos = signal<{ x: number; y: number }>({ x: 0, y: 0 });

  startDrag(payload: DragPayload, event: MouseEvent): void {
    this.dragging.set(payload);
    this.ghostPos.set({ x: event.clientX, y: event.clientY });

    const onMove = (e: MouseEvent) => {
      this.ghostPos.set({ x: e.clientX, y: e.clientY });
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      // dragging signal stays set - canvas will read it on mouseup
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    document.body.style.cursor = 'grabbing';
  }

  endDrag(): DragPayload | null {
    const payload = this.dragging();
    this.dragging.set(null);
    return payload;
  }
}
