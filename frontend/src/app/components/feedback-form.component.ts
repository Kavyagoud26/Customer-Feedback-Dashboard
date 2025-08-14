import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Feedback } from '../services/feedback.service';

@Component({
  selector: 'app-feedback-form',
  template: `
    <div class="form-container">
      <h3>{{ feedback ? 'Edit' : 'Submit' }} Feedback</h3>
      <form [formGroup]="feedbackForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label>Title:</label>
          <input type="text" formControlName="title" class="form-control">
          <div *ngIf="feedbackForm.get('title')?.invalid && feedbackForm.get('title')?.touched" class="error">
            Title is required
          </div>
        </div>
        <div class="form-group">
          <label>Description:</label>
          <textarea formControlName="description" class="form-control"></textarea>
          <div *ngIf="feedbackForm.get('description')?.invalid && feedbackForm.get('description')?.touched" class="error">
            Description is required
          </div>
        </div>
        <div class="form-group">
          <label>Category:</label>
          <select formControlName="category" class="form-control">
            <option value="">Select Category</option>
            <option value="bug">Bug</option>
            <option value="feature">Feature Request</option>
            <option value="improvement">Improvement</option>
            <option value="complaint">Complaint</option>
          </select>
        </div>
        <div class="form-group">
          <label>Customer Email:</label>
          <input type="email" formControlName="customer_email" class="form-control">
          <div *ngIf="feedbackForm.get('customer_email')?.invalid && feedbackForm.get('customer_email')?.touched" class="error">
            Valid email is required
          </div>
        </div>
        <div class="form-group">
          <label>Customer Phone:</label>
          <input type="tel" formControlName="customer_phone" class="form-control">
          <div *ngIf="feedbackForm.get('customer_phone')?.invalid && feedbackForm.get('customer_phone')?.touched" class="error">
            Valid phone number is required
          </div>
        </div>
        <div class="form-group" *ngIf="feedback">
          <label>Status:</label>
          <select formControlName="status" class="form-control">
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <button type="submit" [disabled]="feedbackForm.invalid" class="btn btn-primary">
          {{ feedback ? 'Update' : 'Submit' }}
        </button>
        <button type="button" (click)="onCancel()" class="btn btn-secondary">Cancel</button>
      </form>
    </div>
  `,
  styles: [`
    .form-container { max-width: 600px; margin: 20px auto; padding: 20px; }
    .form-group { margin-bottom: 15px; }
    .form-control { width: 100%; padding: 8px; }
    .error { color: red; font-size: 12px; }
    .btn { padding: 10px 20px; margin-right: 10px; border: none; cursor: pointer; }
    .btn-primary { background: #007bff; color: white; }
    .btn-secondary { background: #6c757d; color: white; }
    .btn:disabled { background: #ccc; }
  `]
})
export class FeedbackFormComponent {
  @Input() feedback: Feedback | null = null;
  @Output() save = new EventEmitter<Feedback>();
  @Output() cancel = new EventEmitter<void>();

  feedbackForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.feedbackForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      category: ['', Validators.required],
      customer_email: ['', [Validators.required, Validators.email]],
      customer_phone: ['', [Validators.pattern(/^\d{10}$/)]],
      status: ['pending']
    });
  }

  ngOnInit(): void {
    if (this.feedback) {
      this.feedbackForm.patchValue(this.feedback);
    }
  }

  onSubmit(): void {
    if (this.feedbackForm.valid) {
      this.save.emit(this.feedbackForm.value);
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }
}