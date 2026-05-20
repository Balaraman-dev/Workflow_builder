import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NodeConfigModalComponent } from './node-config-modal.component';
import { ReactiveFormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { WorkflowNode } from '../../../core/workflow/workflow-manager';
import { By } from '@angular/platform-browser';

describe('NodeConfigModalComponent', () => {
  let component: NodeConfigModalComponent;
  let fixture: ComponentFixture<NodeConfigModalComponent>;

  // FIX: added the required 'label' field to match WorkflowNode interface
  const mockNode: WorkflowNode = {
    id: '123',
    type: 'filter',
    label: 'Filter',
    x: 0,
    y: 0,
    config: { field: 'country' }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NodeConfigModalComponent, ReactiveFormsModule, LucideAngularModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NodeConfigModalComponent);
    component = fixture.componentInstance;
    component.node = mockNode;

    // Simulate ngOnChanges
    component.ngOnChanges({
      node: {
        currentValue: mockNode,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true
      }
    });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should patch form values from node config', () => {
    expect(component.form.value['field']).toBe('country');
  });

  it('should render correct input fields for filter node', () => {
    const inputs = fixture.debugElement.queryAll(By.css('input'));
    expect(inputs.length).toBe(3); // field, operator, value for filter type
  });

  it('should emit save with form values', () => {
    // FIX: use vi.spyOn (Vitest) instead of Jasmine spyOn
    const emitSpy = vi.spyOn(component.save, 'emit');

    component.form.patchValue({ operator: 'equals', value: 'US' });
    component.onSave();

    // FIX: use expect.objectContaining instead of jasmine.objectContaining
    expect(emitSpy).toHaveBeenCalledWith(expect.objectContaining({
      field: 'country',
      operator: 'equals',
      value: 'US',
      splitType: 'ab',
      ratio: '50',
      unit: 'hours'
    }));
  });
});
