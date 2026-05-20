import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkflowNode, WorkflowEdge } from '../../../core/workflow/workflow-manager';
import { NODE_WIDTH, NODE_HEIGHT } from '../../../core/workflow/workflow-constants';

@Component({
  selector: '[app-svg-edge]',
  standalone: true,
  imports: [CommonModule],
  template: `
    <svg:g (dblclick)="onDoubleClick()" class="edge-group">
      <svg:path [attr.d]="d" fill="none" stroke="transparent" stroke-width="14" class="hover-area" />
      <svg:path
        [attr.d]="d"
        fill="none"
        stroke="#b4b9c4"
        stroke-width="1.5"
        stroke-linecap="round"
        class="edge-path"
      />
      <svg:path [attr.d]="arrowPath" fill="#b4b9c4" class="edge-arrow" />
      
      <svg:g class="delete-btn" [attr.transform]="'translate(' + midX + ',' + midY + ')'" (click)="onClickDelete($event)">
        <svg:circle r="8" fill="#af2f2fff" />
        <svg:path d="M -3 -3 L 3 3 M -3 3 L 3 -3" stroke="white" stroke-width="1.5" stroke-linecap="round" />
      </svg:g>
    </svg:g>
  `,
  styles: [`
    .edge-group .delete-btn {
      opacity: 0;
      transition: opacity 0.15s ease-in-out;
      cursor: pointer;
    }
    .edge-group:hover .delete-btn {
      opacity: 1;
    }
    .delete-btn {
      color: #2f9aafff;
    }
    .edge-group:hover .edge-path {
      stroke: #8b92a5;
      stroke-width: 2px;
    }
    .edge-group:hover .edge-arrow {
      fill: #8b92a5;
    }
    .hover-area {
      cursor: pointer;
    }
  `]
})
export class SvgEdgeComponent {
  @Input() edge!: WorkflowEdge;
  @Input() sourceNode!: WorkflowNode;
  @Input() targetNode!: WorkflowNode;

  @Output() doubleClick = new EventEmitter<string>();

  get sx() { return this.sourceNode.x + NODE_WIDTH / 2; }
  get sy() { return this.sourceNode.y + NODE_HEIGHT; }
  get tx() { return this.targetNode.x + NODE_WIDTH / 2; }
  get ty() { return this.targetNode.y; }

  get midX() { return (this.sx + this.tx) / 2; }
  get midY() { return (this.sy + this.ty) / 2; }

  get d() {
    const dy = Math.abs(this.ty - this.sy);
    const cp = Math.max(40, dy * 0.45);
    return `M ${this.sx} ${this.sy} C ${this.sx} ${this.sy + cp}, ${this.tx} ${this.ty - cp}, ${this.tx} ${this.ty}`;
  }

  get arrowPath() {
    const dy = Math.abs(this.ty - this.sy);
    const cp = Math.max(40, dy * 0.45);
    const c2x = this.tx;
    const c2y = this.ty - cp;
    const dx = this.tx - c2x;
    const dyVector = this.ty - c2y;
    const len = Math.hypot(dx, dyVector) || 1;
    const ux = dx / len;
    const uy = dyVector / len;
    const arrowLength = 8;
    const halfWidth = 4;
    const baseX = this.tx - ux * arrowLength;
    const baseY = this.ty - uy * arrowLength;
    const perpX = -uy;
    const perpY = ux;
    const leftX = baseX + perpX * halfWidth;
    const leftY = baseY + perpY * halfWidth;
    const rightX = baseX - perpX * halfWidth;
    const rightY = baseY - perpY * halfWidth;

    return `M ${this.tx} ${this.ty} L ${leftX} ${leftY} L ${rightX} ${rightY} Z`;
  }

  onDoubleClick() {
    this.doubleClick.emit(this.edge.id);
  }

  onClickDelete(e: MouseEvent) {
    e.stopPropagation();
    this.doubleClick.emit(this.edge.id);
  }
}

@Component({
  selector: '[app-svg-temp-edge]',
  standalone: true,
  imports: [CommonModule],
  template: `
    <svg:g>
      <svg:path [attr.d]="d" fill="none" stroke="#3b5fe0" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.6" stroke-linecap="round" />
      <svg:path [attr.d]="arrowPath" fill="#3b5fe0" opacity="0.6" />
    </svg:g>
  `
})
export class SvgTempEdgeComponent {
  @Input() startX!: number;
  @Input() startY!: number;
  @Input() endX!: number;
  @Input() endY!: number;

  get d() {
    const dy = Math.abs(this.endY - this.startY);
    const cp = Math.max(40, dy * 0.45);
    return `M ${this.startX} ${this.startY} C ${this.startX} ${this.startY + cp}, ${this.endX} ${this.endY - cp}, ${this.endX} ${this.endY}`;
  }

  get arrowPath() {
    const dy = Math.abs(this.endY - this.startY);
    const cp = Math.max(40, dy * 0.45);
    const c2x = this.endX;
    const c2y = this.endY - cp;
    const dx = this.endX - c2x;
    const dyVector = this.endY - c2y;
    const len = Math.hypot(dx, dyVector) || 1;
    const ux = dx / len;
    const uy = dyVector / len;
    const arrowLength = 8;
    const halfWidth = 4;
    const baseX = this.endX - ux * arrowLength;
    const baseY = this.endY - uy * arrowLength;
    const perpX = -uy;
    const perpY = ux;
    const leftX = baseX + perpX * halfWidth;
    const leftY = baseY + perpY * halfWidth;
    const rightX = baseX - perpX * halfWidth;
    const rightY = baseY - perpY * halfWidth;

    return `M ${this.endX} ${this.endY} L ${leftX} ${leftY} L ${rightX} ${rightY} Z`;
  }
}
