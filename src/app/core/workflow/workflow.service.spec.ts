import { TestBed } from '@angular/core/testing';
import { WorkflowService } from './workflow.service';
import { firstValueFrom, skip } from 'rxjs';

describe('WorkflowService', () => {
  let service: WorkflowService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkflowService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should emit new node on addNode', async () => {
    // skip(1) skips the initial BehaviorSubject emission, await the next one
    const nextEmission = firstValueFrom(service.nodes$.pipe(skip(1)));

    service.addNode('action', 50, 60);

    const nodes = await nextEmission;
    expect(nodes.length).toBe(1);
    expect(nodes[0].type).toBe('action');
    expect(nodes[0].x).toBe(50);
  });

  it('should emit node removal', async () => {
    const node = service.addNode('action', 50, 60);

    const nextEmission = firstValueFrom(service.nodes$.pipe(skip(1)));

    service.removeNode(node.id);

    const nodes = await nextEmission;
    expect(nodes.length).toBe(0);
  });

  it('should update node position', async () => {
    const node = service.addNode('action', 0, 0);

    const nextEmission = firstValueFrom(service.nodes$.pipe(skip(1)));

    service.updateNodePosition(node.id, 100, 200);

    const nodes = await nextEmission;
    expect(nodes[0].x).toBe(100);
    expect(nodes[0].y).toBe(200);
  });
});
