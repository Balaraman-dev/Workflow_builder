import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkflowCanvasComponent } from './workflow-canvas.component';
import { WorkflowService } from '../../../core/workflow/workflow.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { LucideAngularModule } from 'lucide-angular';
import { By } from '@angular/platform-browser';

describe('WorkflowCanvasComponent', () => {
  let component: WorkflowCanvasComponent;
  let fixture: ComponentFixture<WorkflowCanvasComponent>;
  let workflowService: WorkflowService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkflowCanvasComponent, LucideAngularModule],
      providers: [WorkflowService, ToastService]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkflowCanvasComponent);
    component = fixture.componentInstance;
    workflowService = TestBed.inject(WorkflowService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show empty state when no nodes exist', () => {
    const emptyState = fixture.debugElement.query(By.css('.empty-state'));
    expect(emptyState).toBeTruthy();
  });

  it('should render nodes when added to the service', async () => {
    workflowService.addNode('action', 100, 100);
    fixture.detectChanges();

    await fixture.whenStable();

    const emptyState = fixture.debugElement.query(By.css('.empty-state'));
    expect(emptyState).toBeFalsy();
  });

  it('should set drag state on node mousedown', () => {
    const node = workflowService.addNode('action', 100, 100);
    fixture.detectChanges();

    // FIX: use vi.spyOn (Vitest) instead of Jasmine spyOn with .and.returnValue
    vi.spyOn(component, 'getSVGPoint').mockReturnValue({ x: 150, y: 150 });

    const mouseEvent = new MouseEvent('mousedown', { clientX: 150, clientY: 150 });
    component.onNodeMouseDown({ e: mouseEvent, nodeId: node.id });

    expect(component.dragState).toBeTruthy();
    expect(component.dragState?.nodeId).toBe(node.id);
  });
});
