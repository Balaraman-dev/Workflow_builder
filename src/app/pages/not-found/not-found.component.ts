import { Component } from '@angular/core';

@Component({
  selector: 'app-not-found',
  standalone: true,
  template: `
    <div style="display: flex; align-items: center; justify-content: center; height: 100vh; font-family: var(--font-sans)">
      <div style="text-align: center;">
        <h1 style="font-size: 2rem; font-weight: bold; margin-bottom: 1rem;">404</h1>
        <p style="color: var(--muted-fg);">Page not found</p>
      </div>
    </div>
  `
})
export class NotFoundComponent {}
