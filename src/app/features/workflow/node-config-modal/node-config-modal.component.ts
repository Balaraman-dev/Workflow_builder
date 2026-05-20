import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { WorkflowNode } from '../../../core/workflow/workflow-manager';
import { NODE_TYPE_CONFIG } from '../../../core/workflow/workflow-constants';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-node-config-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule, ButtonComponent],
  templateUrl: './node-config-modal.component.html',
  styleUrl: './node-config-modal.component.scss'
})
export class NodeConfigModalComponent implements OnChanges {
  @Input() node!: WorkflowNode;
  @Output() closeModal = new EventEmitter<void>();
  @Output() save = new EventEmitter<Record<string, unknown>>();

  private fb = inject(FormBuilder);
  form: FormGroup;

  constructor() {
    this.form = this.fb.group({
      segmentName: [''],
      segmentId: [''],
      field: [''],
      operator: [''],
      value: [''],
      splitType: ['ab'],
      ratio: ['50'],
      actionType: [''],
      templateId: [''],
      duration: [''],
      unit: ['hours'],
      reason: ['']
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['node'] && this.node) {
      this.form.patchValue(this.node.config as any);
    }
  }

  get cfg() { return NODE_TYPE_CONFIG[this.node.type]; }

  onSave() {
    const config = Object.fromEntries(
      Object.entries(this.form.value).filter(([_, v]) => v !== '' && v !== null && v !== undefined)
    );
    this.save.emit(config as Record<string, unknown>);
    this.onClose();
  }

  onClose() {
    this.closeModal.emit();
  }

  onBackdropClick() {
    this.onClose();
  }
}
