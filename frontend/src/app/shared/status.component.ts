import { Component, input } from '@angular/core';
import { Estado, LABELS } from '../core/models';
@Component({
  selector: 'app-status',
  standalone: true,
  template: `<span [class]="'status status-' + estado()">{{ labels[estado()] }}</span>`,
})
export class StatusComponent {
  estado = input.required<Estado>();
  labels = LABELS;
}
