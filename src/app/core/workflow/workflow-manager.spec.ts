import { WorkflowManager } from './workflow-manager';

describe('WorkflowManager', () => {
  let manager: WorkflowManager;

  beforeEach(() => {
    manager = new WorkflowManager();
  });

  it('should initialize empty', () => {
    const json = manager.toJSON();
    expect(json.nodes.length).toBe(0);
    expect(json.edges.length).toBe(0);
  });

  it('should add a node', () => {
    const node = manager.addNode('audience', 100, 200, { segment: 'test' });
    expect(node).toBeDefined();
    expect(node.type).toBe('audience');
    expect(node.x).toBe(100);
    expect(node.y).toBe(200);
    expect(node.config['segment']).toBe('test');
    expect(manager.toJSON().nodes.length).toBe(1);
  });

  it('should auto-generate label from type', () => {
    const node = manager.addNode('filter', 0, 0);
    expect(node.label).toBe('Filter');
  });

  it('should remove a node and connected edges', () => {
    const n1 = manager.addNode('audience', 0, 0);
    const n2 = manager.addNode('action', 100, 100);
    manager.addEdge(n1.id, n2.id);

    expect(manager.toJSON().edges.length).toBe(1);

    manager.removeNode(n1.id);

    expect(manager.toJSON().nodes.length).toBe(1);
    expect(manager.toJSON().edges.length).toBe(0);
  });

  it('should prevent cyclic edges', () => {
    const n1 = manager.addNode('audience', 0, 0);
    const n2 = manager.addNode('action', 100, 100);

    manager.addEdge(n1.id, n2.id);
    const cyclicEdge = manager.addEdge(n2.id, n1.id);

    expect(cyclicEdge).toBeNull();
    expect(manager.toJSON().edges.length).toBe(1);
  });

  it('should prevent duplicate edges', () => {
    const n1 = manager.addNode('audience', 0, 0);
    const n2 = manager.addNode('action', 100, 100);

    manager.addEdge(n1.id, n2.id);
    const duplicateEdge = manager.addEdge(n1.id, n2.id);

    expect(duplicateEdge).toBeNull();
    expect(manager.toJSON().edges.length).toBe(1);
  });
});
