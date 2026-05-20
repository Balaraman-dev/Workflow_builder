import { Component } from '@angular/core';
import { WorkflowBuilderComponent } from '../../features/workflow/workflow-builder/workflow-builder.component';

@Component({
  selector: 'app-workflow-page',
  standalone: true,
  imports: [WorkflowBuilderComponent],
  template: `<app-workflow-builder></app-workflow-builder>`,
  styles: [`:host { display: block; height: 100vh; width: 100vw; }`]
})
export class WorkflowPageComponent {}
