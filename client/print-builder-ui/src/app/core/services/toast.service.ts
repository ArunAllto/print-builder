import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  message = signal('');

  show(msg: string, duration = 2000): void {
    this.message.set(msg);
    setTimeout(() => this.message.set(''), duration);
  }
}
