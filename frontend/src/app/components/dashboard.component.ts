import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { FeedbackService, Feedback } from '../services/feedback.service';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard">
      <header>
        <h1>Customer Feedback Dashboard</h1>
        <button (click)="logout()" class="btn btn-secondary">Logout</button>
      </header>
      
      <div class="filters">
        <select [(ngModel)]="selectedCategory" (change)="loadFeedback()" class="form-control">
          <option value="">All Categories</option>
          <option value="bug">Bug</option>
          <option value="feature">Feature Request</option>
          <option value="improvement">Improvement</option>
          <option value="complaint">Complaint</option>
        </select>
        <select [(ngModel)]="selectedStatus" (change)="loadFeedback()" class="form-control">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        <button (click)="showForm = true" class="btn btn-primary">Add Feedback</button>
      </div>

      <app-feedback-form 
        *ngIf="showForm" 
        [feedback]="editingFeedback"
        (save)="saveFeedback($event)"
        (cancel)="cancelForm()">
      </app-feedback-form>

      <div class="feedback-table" *ngIf="!showForm">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Status</th>
              <th>Customer Email</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of feedbackList">
              <td>{{ item.title }}</td>
              <td>{{ item.category }}</td>
              <td>{{ item.status }}</td>
              <td>{{ item.customer_email }}</td>
              <td>{{ item.created_at | date:'short' }}</td>
              <td>
                <button (click)="editFeedback(item)" class="btn btn-sm">Edit</button>
                <button (click)="deleteFeedback(item.id!)" class="btn btn-danger btn-sm">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div *ngIf="error" class="error">{{ error }}</div>
    </div>
  `,
  styles: [`
    .dashboard { padding: 20px; }
    header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .filters { display: flex; gap: 10px; margin-bottom: 20px; }
    .form-control { padding: 8px; }
    .btn { padding: 8px 16px; border: none; cursor: pointer; }
    .btn-primary { background: #007bff; color: white; }
    .btn-secondary { background: #6c757d; color: white; }
    .btn-danger { background: #dc3545; color: white; }
    .btn-sm { padding: 4px 8px; font-size: 12px; margin-right: 5px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background-color: #f2f2f2; }
    .error { color: red; margin-top: 10px; }
  `]
})
export class DashboardComponent implements OnInit {
  feedbackList: Feedback[] = [];
  selectedCategory = '';
  selectedStatus = '';
  showForm = false;
  editingFeedback: Feedback | null = null;
  error = '';

  constructor(
    private feedbackService: FeedbackService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadFeedback();
  }

  loadFeedback(): void {
    this.feedbackService.getFeedback(this.selectedCategory, this.selectedStatus).subscribe({
      next: (data) => this.feedbackList = data,
      error: (err) => this.error = err.error?.error || 'Failed to load feedback'
    });
  }

  saveFeedback(feedback: Feedback): void {
    if (this.editingFeedback) {
      this.feedbackService.updateFeedback(this.editingFeedback.id!, feedback).subscribe({
        next: () => {
          this.loadFeedback();
          this.cancelForm();
        },
        error: (err) => this.error = err.error?.error || 'Failed to update feedback'
      });
    } else {
      this.feedbackService.createFeedback(feedback).subscribe({
        next: () => {
          this.loadFeedback();
          this.cancelForm();
        },
        error: (err) => this.error = err.error?.error || 'Failed to create feedback'
      });
    }
  }

  editFeedback(feedback: Feedback): void {
    this.editingFeedback = feedback;
    this.showForm = true;
  }

  deleteFeedback(id: number): void {
    if (confirm('Are you sure you want to delete this feedback?')) {
      this.feedbackService.deleteFeedback(id).subscribe({
        next: () => this.loadFeedback(),
        error: (err) => this.error = err.error?.error || 'Failed to delete feedback'
      });
    }
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingFeedback = null;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}