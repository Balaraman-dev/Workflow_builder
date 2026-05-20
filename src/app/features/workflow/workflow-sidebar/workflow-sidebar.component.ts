import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { NodeType } from '../../../core/workflow/workflow-manager';
import { NODE_TYPE_CONFIG } from '../../../core/workflow/workflow-constants';

@Component({
  selector: 'app-workflow-sidebar',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './workflow-sidebar.component.html',
  styleUrl: './workflow-sidebar.component.scss'
})
export class WorkflowSidebarComponent {
  nodeTypes: NodeType[] = ['audience', 'filter', 'split', 'action', 'wait', 'end'];
  config = NODE_TYPE_CONFIG;
  hoveredType: NodeType | null = null;
  isCollapsed = false;

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }

  onDragStart(event: DragEvent, type: NodeType) {
    if (event.dataTransfer) {
      event.dataTransfer.setData('workflow/node-type', type);
      event.dataTransfer.effectAllowed = 'move';
    }
  }
}
