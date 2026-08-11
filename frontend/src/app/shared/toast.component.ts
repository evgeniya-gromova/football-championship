import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (toast.message(); as message) {
      <button
        class="toast"
        [class.toast--error]="message.kind === 'error'"
        (click)="toast.clear()"
      >
        {{ message.text }}
      </button>
    }
  `,
})
export class ToastComponent {
  protected readonly toast = inject(ToastService);
}
