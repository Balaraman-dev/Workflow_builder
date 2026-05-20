import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './toast.service';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="toast-container">
      <div *ngFor="let toast of toastService.toasts()"
           class="toast"
           [ngClass]="'toast--' + toast.type">
        <div class="toast__icon">
          <lucide-icon *ngIf="toast.icon" [name]="toast.icon" [size]="16"></lucide-icon>
          <ng-container *ngIf="!toast.icon">
            <lucide-icon *ngIf="toast.type === 'success'" name="check-circle" [size]="16"></lucide-icon>
            <lucide-icon *ngIf="toast.type === 'error'" name="alert-circle" [size]="16"></lucide-icon>
            <lucide-icon *ngIf="toast.type === 'info'" name="info" [size]="16"></lucide-icon>
          </ng-container>
        </div>
        <div class="toast__message">{{ toast.message }}</div>
        <button class="toast__close" (click)="toastService.dismiss(toast.id)">
          <lucide-icon name="x" [size]="14"></lucide-icon>
        </button>
      </div>
    </div>
  `,
  styleUrl: './toast.component.scss'
})
export class ToastContainerComponent {
  toastService = inject(ToastService);
}
