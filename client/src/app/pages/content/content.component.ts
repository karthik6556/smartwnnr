import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ContentItem } from '../../types';

@Component({
  selector: 'app-content',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './content.component.html',
  styleUrl: './content.component.scss'
})
export class ContentComponent implements OnInit {
  content: ContentItem[] = [];
  loading = false;
  error = '';
  demoMode = false;

  draft: Partial<ContentItem> = {
    title: '',
    summary: '',
    category: 'Reporting',
    status: 'draft'
  };

  statuses: ContentItem['status'][] = ['draft', 'published', 'archived'];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.loadContent();
  }

  loadContent() {
    this.loading = true;
    this.error = '';
    this.api.get<{ content: ContentItem[] }>('/api/content').subscribe({
      next: (response) => {
        this.content = response.content;
        this.demoMode = false;
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load content. Showing demo list.';
        this.content = this.buildFallbackContent();
        this.demoMode = true;
        this.loading = false;
      }
    });
  }

  createContent() {
    if (!this.draft.title) return;
    this.api.post<{ content: ContentItem }>('/api/content', this.draft).subscribe({
      next: (response) => {
        this.content = [response.content, ...this.content];
        this.draft = { title: '', summary: '', category: 'Reporting', status: 'draft' };
      }
    });
  }

  updateContent(item: ContentItem, status: ContentItem['status']) {
    this.api.patch<{ content: ContentItem }>(`/api/content/${item._id}`, { status }).subscribe({
      next: (response) => {
        this.content = this.content.map((entry) => (entry._id === item._id ? response.content : entry));
      }
    });
  }

  deleteContent(item: ContentItem) {
    this.api.delete<{ message: string }>(`/api/content/${item._id}`).subscribe({
      next: () => {
        this.content = this.content.filter((entry) => entry._id !== item._id);
      }
    });
  }

  private buildFallbackContent(): ContentItem[] {
    return [
      {
        _id: 'demo-content-1',
        title: 'Q1 Growth Playbook',
        summary: 'Tactical overview of pipeline, conversion, and uplift opportunities.',
        status: 'published',
        category: 'Strategy',
        views: 1420
      },
      {
        _id: 'demo-content-2',
        title: 'Customer Health Scorecard',
        summary: 'Signals for retention risk and expansion opportunities.',
        status: 'published',
        category: 'Retention',
        views: 980
      },
      {
        _id: 'demo-content-3',
        title: 'Executive Weekly Digest',
        summary: 'Auto-generated leadership brief for weekly performance.',
        status: 'draft',
        category: 'Reporting',
        views: 640
      },
      {
        _id: 'demo-content-4',
        title: 'Expansion Playbook',
        summary: 'Cross-sell and up-sell playbook for key accounts.',
        status: 'published',
        category: 'Revenue',
        views: 1110
      }
    ];
  }
}
