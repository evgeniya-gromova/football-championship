import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  text: string;
  kind: 'success' | 'error';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly message = signal<ToastMessage | null>(null);
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  show(text: string, kind: ToastMessage['kind'] = 'success'): void {
    if (this.timeoutId) clearTimeout(this.timeoutId);
    this.message.set({ text, kind });
    this.timeoutId = setTimeout(() => this.message.set(null), 4_000);
  }

  clear(): void {
    this.message.set(null);
  }
}
