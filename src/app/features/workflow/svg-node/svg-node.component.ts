import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { WorkflowNode } from '../../../core/workflow/workflow-manager';
import { NODE_TYPE_CONFIG, NODE_WIDTH, NODE_HEIGHT, CONNECTOR_RADIUS } from '../../../core/workflow/workflow-constants';

function hexToRgb(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

@Component({
  selector: '[app-svg-node]',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './svg-node.component.html'
})
export class SvgNodeComponent {
  @Input() node!: WorkflowNode;
  @Input() isSelected = false;
  @Input() isConnected = false;

  @Output() nodeMouseDown = new EventEmitter<{ e: MouseEvent; nodeId: string }>();
  @Output() connectorMouseDown = new EventEmitter<{ e: MouseEvent; nodeId: string; type: 'output' }>();
  @Output() connectorMouseUp = new EventEmitter<{ e: MouseEvent; nodeId: string; type: 'input' }>();
  @Output() nodeDblClick = new EventEmitter<string>();

  get cfg() { return NODE_TYPE_CONFIG[this.node.type]; }
  get w() { return NODE_WIDTH; }
  get h() { return NODE_HEIGHT; }
  get connectorRadius() { return CONNECTOR_RADIUS; }

  get rgb() { return hexToRgb(this.cfg.color); }
  get bgTint() { return `rgba(${this.rgb.r}, ${this.rgb.g}, ${this.rgb.b}, 0.06)`; }
  get iconBg() { return `rgba(${this.rgb.r}, ${this.rgb.g}, ${this.rgb.b}, 0.12)`; }

  onMouseDown(e: MouseEvent) {
    e.stopPropagation();
    this.nodeMouseDown.emit({ e, nodeId: this.node.id });
  }

  onDoubleClick() {
    this.nodeDblClick.emit(this.node.id);
  }

  onNodeMouseUp(e: MouseEvent) {
    this.connectorMouseUp.emit({ e, nodeId: this.node.id, type: 'input' });
  }

  onConnectorMouseDown(e: MouseEvent) {
    e.stopPropagation();
    this.connectorMouseDown.emit({ e, nodeId: this.node.id, type: 'output' });
  }

  onConnectorMouseUp(e: MouseEvent) {
    e.stopPropagation();
    this.connectorMouseUp.emit({ e, nodeId: this.node.id, type: 'input' });
  }
}
