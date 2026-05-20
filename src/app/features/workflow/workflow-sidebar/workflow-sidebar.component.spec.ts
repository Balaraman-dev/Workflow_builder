import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkflowSidebarComponent } from './workflow-sidebar.component';
import { LucideAngularModule } from 'lucide-angular';
import { By } from '@angular/platform-browser';

describe('WorkflowSidebarComponent', () => {
  let component: WorkflowSidebarComponent;
  let fixture: ComponentFixture<WorkflowSidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkflowSidebarComponent, LucideAngularModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkflowSidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render all node types', () => {
    const nodes = fixture.debugElement.queryAll(By.css('.node-card'));
    expect(nodes.length).toBe(6); // audience, filter, split, action, wait, end
  });

  it('should call onDragStart with correct type on dragstart', () => {
    // FIX: use vi.spyOn (Vitest) instead of Jasmine spyOn; test method directly
    const dragStartSpy = vi.spyOn(component, 'onDragStart');

    const node = fixture.debugElement.query(By.css('.node-card'));
    const dataTransfer = new DataTransfer();
    const dragEvent = new DragEvent('dragstart', { dataTransfer });

    node.nativeElement.dispatchEvent(dragEvent);

    // The first node in nodeTypes is 'audience'
    expect(dragStartSpy).toHaveBeenCalledWith(expect.any(DragEvent), 'audience');
  });
});
