import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, fromEvent } from 'rxjs';
import { LucideAngularModule } from 'lucide-angular';
import { WorkflowService } from '../../../core/workflow/workflow.service';
import { WorkflowNode, NodeType } from '../../../core/workflow/workflow-manager';
import { NODE_WIDTH, NODE_HEIGHT } from '../../../core/workflow/workflow-constants';
import { SvgNodeComponent } from '../svg-node/svg-node.component';
import { SvgEdgeComponent, SvgTempEdgeComponent } from '../svg-edge/svg-edge.component';
import { NodeConfigModalComponent } from '../node-config-modal/node-config-modal.component';
import { ToastService } from '../../../shared/components/toast/toast.service';

interface DragState { type: 'node'; nodeId: string; offsetX: number; offsetY: number; }
interface ConnectState { sourceId: string; startX: number; startY: number; endX: number; endY: number; }
interface PanState { startX: number; startY: number; originX: number; originY: number; }

@Component({
  selector: 'app-workflow-canvas',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, SvgNodeComponent, SvgEdgeComponent, SvgTempEdgeComponent, NodeConfigModalComponent],
  templateUrl: './workflow-canvas.component.html',
  styleUrl: './workflow-canvas.component.scss'
})

export class WorkflowCanvasComponent implements OnInit, OnDestroy {
  @ViewChild('svgCanvas') svgRef!: ElementRef<SVGSVGElement>;

  wf = inject(WorkflowService);
  toast = inject(ToastService);
  cdr = inject(ChangeDetectorRef);
  nodes$ = this.wf.nodes$;
  edges$ = this.wf.edges$;

  selectedNode: string | null = null;
  dragState: DragState | null = null;
  connectState: ConnectState | null = null;
  panState: PanState | null = null;
  viewBox = { x: -100, y: -50, w: 1200, h: 800 };
  configNode: WorkflowNode | null = null;
  showJSON = false;
  gridSize = 20;

  private subs = new Subscription();

  ngOnInit() {
    this.subs.add(fromEvent<MouseEvent>(window, 'mousemove').subscribe(e => this.onMouseMove(e)));
    this.subs.add(fromEvent<MouseEvent>(window, 'mouseup').subscribe(() => this.onMouseUp()));
    this.subs.add(fromEvent<KeyboardEvent>(window, 'keydown').subscribe(e => this.onKeyDown(e)));
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  getSVGPoint(clientX: number, clientY: number) {
    if (!this.svgRef?.nativeElement) return { x: 0, y: 0 };
    const svg = this.svgRef.nativeElement;
    const rect = svg.getBoundingClientRect();
    const x = this.viewBox.x + ((clientX - rect.left) / rect.width) * this.viewBox.w;
    const y = this.viewBox.y + ((clientY - rect.top) / rect.height) * this.viewBox.h;
    return { x, y };
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    const type = e.dataTransfer?.getData('workflow/node-type') as NodeType;
    if (!type) return;
    const pt = this.getSVGPoint(e.clientX, e.clientY);
    const node = this.wf.addNode(type, pt.x - NODE_WIDTH / 2, pt.y - NODE_HEIGHT / 2);
    this.configNode = node;
  }

  onDragOver(e: DragEvent) {
    e.preventDefault();
  }

  onNodeMouseDown(event: { e: MouseEvent; nodeId: string }) {
    const { e, nodeId } = event;
    const pt = this.getSVGPoint(e.clientX, e.clientY);
    const node = this.wf.toJSON().nodes.find(n => n.id === nodeId);
    if (!node) return;
    this.wf.saveHistory();
    this.selectedNode = nodeId;
    this.dragState = { type: 'node', nodeId, offsetX: pt.x - node.x, offsetY: pt.y - node.y };
  }

  onConnectorMouseDown(event: { e: MouseEvent; nodeId: string; type: 'output' }) {
    const { e, nodeId } = event;
    const node = this.wf.toJSON().nodes.find(n => n.id === nodeId);
    if (!node) return;
    const sx = node.x + NODE_WIDTH / 2;
    const sy = node.y + NODE_HEIGHT;
    const pt = this.getSVGPoint(e.clientX, e.clientY);
    this.connectState = { sourceId: nodeId, startX: sx, startY: sy, endX: pt.x, endY: pt.y };
  }

  onConnectorMouseUp(event: { e: MouseEvent; nodeId: string; type: 'input' }) {
    const { nodeId } = event;
    if (this.connectState) {
      this.wf.addEdge(this.connectState.sourceId, nodeId);
      this.connectState = null;
    }
  }

  onCanvasMouseDown(e: MouseEvent) {
    const target = e.target as SVGElement;
    if (target === this.svgRef?.nativeElement || target.classList?.contains('canvas-bg')) {
      this.selectedNode = null;
      this.panState = { startX: e.clientX, startY: e.clientY, originX: this.viewBox.x, originY: this.viewBox.y };
    }
  }

  onMouseMove(e: MouseEvent) {
    if (this.dragState) {
      const pt = this.getSVGPoint(e.clientX, e.clientY);
      this.wf.updateNodePosition(this.dragState.nodeId, pt.x - this.dragState.offsetX, pt.y - this.dragState.offsetY);
    } else if (this.connectState) {
      const pt = this.getSVGPoint(e.clientX, e.clientY);
      this.connectState = { ...this.connectState, endX: pt.x, endY: pt.y };
      this.cdr.detectChanges();
    } else if (this.panState) {
      const svg = this.svgRef?.nativeElement;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const dx = ((e.clientX - this.panState.startX) / rect.width) * this.viewBox.w;
      const dy = ((e.clientY - this.panState.startY) / rect.height) * this.viewBox.h;
      this.viewBox = { ...this.viewBox, x: this.panState.originX - dx, y: this.panState.originY - dy };
      this.cdr.detectChanges();
    }
  }

  onMouseUp() {
    this.dragState = null;
    this.connectState = null;
    this.panState = null;
    this.cdr.detectChanges();
  }

  @HostListener('wheel', ['$event'])
  onWheel(e: WheelEvent) {
    e.preventDefault();
    const scale = e.deltaY > 0 ? 1.08 : 0.92;
    const pt = this.getSVGPoint(e.clientX, e.clientY);

    const nw = this.viewBox.w * scale;
    const nh = this.viewBox.h * scale;
    const nx = pt.x - (pt.x - this.viewBox.x) * scale;
    const ny = pt.y - (pt.y - this.viewBox.y) * scale;

    this.viewBox = { x: nx, y: ny, w: nw, h: nh };
  }

  onKeyDown(e: KeyboardEvent) {
    if ((e.key === 'Delete' || e.key === 'Backspace') && this.selectedNode && !this.configNode) {
      this.wf.removeNode(this.selectedNode);
      this.selectedNode = null;
    }
  }

  getNode(id: string): WorkflowNode | undefined {
    return this.wf.toJSON().nodes.find(n => n.id === id);
  }

  hasIncomingEdge(nodeId: string, edges: any[] | null): boolean {
    if (!edges) return false;
    return edges.some(e => e.target === nodeId);
  }

  trackByNode(index: number, node: WorkflowNode) { return node.id; }
  trackByEdge(index: number, edge: any) { return edge.id; }

  exportJSON() {
    const json = JSON.stringify(this.wf.toJSON(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow-export.json`;
    a.click();
    window.URL.revokeObjectURL(url);
    this.toast.show('Workflow downloaded', 'success', 'download');
  }

  copyJSON() {
    const json = JSON.stringify(this.wf.toJSON(), null, 2);
    navigator.clipboard.writeText(json).then(() => {
      this.toast.show('JSON copied to clipboard', 'success', 'copy');
    });
  }

  undo() {
    if (this.wf.canUndo()) {
      this.wf.undo();
      this.toast.show('Action undone', 'info', 'undo');
    } else {
      this.toast.show('Nothing to undo', 'error', 'info');
    }
  }

  redo() {
    if (this.wf.canRedo()) {
      this.wf.redo();
      this.toast.show('Action redone', 'info', 'redo');
    } else {
      this.toast.show('Nothing to redo', 'error', 'info');
    }
  }

  clearCanvas() {
    if (this.wf.toJSON().nodes.length === 0) {
      this.toast.show('Canvas is already empty', 'info', 'info');
      return;
    }
    if (window.confirm('Are you sure you want to clear the entire canvas?')) {
      this.wf.clear();
      this.toast.show('Canvas cleared successfully', 'success', 'trash-2');
    }
  }

  zoomIn() {
    this.viewBox = { x: this.viewBox.x + 20, y: this.viewBox.y + 20, w: this.viewBox.w - 40, h: this.viewBox.h - 40 };
  }

  zoomOut() {
    this.viewBox = { x: this.viewBox.x - 20, y: this.viewBox.y - 20, w: this.viewBox.w + 40, h: this.viewBox.h + 40 };
  }
}
