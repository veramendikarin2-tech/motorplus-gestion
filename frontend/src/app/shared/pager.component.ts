import { Component, input, output } from '@angular/core';
@Component({
  selector: 'app-pager',
  standalone: true,
  template: `<div class="pager">
    <span>{{ total() }} registros · Página {{ page() + 1 }} de {{ pages() || 1 }}</span>
    <div class="d-flex gap-2">
      <button
        class="btn btn-outline-secondary btn-sm"
        [disabled]="page() === 0 || busy()"
        (click)="change.emit(page() - 1)"
      >
        Anterior</button
      ><button
        class="btn btn-outline-secondary btn-sm"
        [disabled]="page() + 1 >= pages() || busy()"
        (click)="change.emit(page() + 1)"
      >
        Siguiente
      </button>
    </div>
  </div>`,
})
export class PagerComponent {
  total = input(0);
  page = input(0);
  pages = input(0);
  busy = input(false);
  change = output<number>();
}
