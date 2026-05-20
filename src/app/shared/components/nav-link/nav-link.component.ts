import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-nav-link',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <a [routerLink]="to"
       routerLinkActive="active"
       [routerLinkActiveOptions]="{ exact: exact }"
       class="nav-link">
      <lucide-icon *ngIf="icon" [name]="icon" [size]="16" class="nav-link__icon"></lucide-icon>
      <span class="nav-link__label"><ng-content></ng-content></span>
    </a>
  `,
  styleUrl: './nav-link.component.scss'
})
export class NavLinkComponent {
  @Input() to!: string;
  @Input() icon?: string;
  @Input() exact = false;
}
