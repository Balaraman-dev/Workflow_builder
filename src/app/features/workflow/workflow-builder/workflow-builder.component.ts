import { Component } from '@angular/core';
import { WorkflowSidebarComponent } from '../workflow-sidebar/workflow-sidebar.component';
import { WorkflowCanvasComponent } from '../workflow-canvas/workflow-canvas.component';

@Component({
  selector: 'app-workflow-builder',
  standalone: true,
  imports: [WorkflowSidebarComponent, WorkflowCanvasComponent],
  template: `
    <div class="workflow-builder">
      <app-workflow-sidebar></app-workflow-sidebar>
      <app-workflow-canvas></app-workflow-canvas>
    </div>
  `,
  styles: [`
    .workflow-builder {
      display: flex;
      height: 100vh;
      background: var(--background);
      color: var(--foreground);
      overflow: hidden;
      font-family: var(--font-sans);
    }
    app-workflow-sidebar {
      flex-shrink: 0;
      display: flex;
      height: 100%;
    }
    app-workflow-canvas {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      height: 100%;
      position: relative;
    }
  `]
})
export class WorkflowBuilderComponent {}
