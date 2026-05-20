import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { WorkflowManager, WorkflowNode, WorkflowEdge, NodeType } from './workflow-manager';

@Injectable({
  providedIn: 'root'
})
export class WorkflowService {
  private manager = new WorkflowManager();
  private graph$ = new BehaviorSubject(this.manager.toJSON());

  readonly nodes$ = this.graph$.pipe(map(g => g.nodes));
  readonly edges$ = this.graph$.pipe(map(g => g.edges));

  constructor() {
    this.manager.subscribe(() => {
      this.graph$.next(this.manager.toJSON());
    });
  }

  addNode(type: NodeType, x: number, y: number, config?: Record<string, unknown>): WorkflowNode {
    return this.manager.addNode(type, x, y, config);
  }

  removeNode(id: string): void {
    this.manager.removeNode(id);
  }

  updateNodePosition(id: string, x: number, y: number): void {
    this.manager.updateNodePosition(id, x, y);
  }

  updateNodeConfig(id: string, config: Record<string, unknown>): void {
    this.manager.updateNodeConfig(id, config);
  }

  addEdge(source: string, target: string): WorkflowEdge | null {
    return this.manager.addEdge(source, target);
  }

  removeEdge(id: string): void {
    this.manager.removeEdge(id);
  }

  clear(): void {
    this.manager.clear();
  }

  saveHistory(): void {
    this.manager.saveHistory();
  }

  undo(): void {
    this.manager.undo();
  }

  redo(): void {
    this.manager.redo();
  }

  canUndo(): boolean {
    return this.manager.canUndo();
  }

  canRedo(): boolean {
    return this.manager.canRedo();
  }

  toJSON() {
    return this.manager.toJSON();
  }
}
