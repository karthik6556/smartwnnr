export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'analyst' | 'viewer';
  status: 'active' | 'disabled' | 'pending';
  createdAt?: string;
  lastLogin?: string;
}

export interface ContentItem {
  _id: string;
  title: string;
  summary?: string;
  status: 'published' | 'draft' | 'archived';
  category?: string;
  tags?: string[];
  views: number;
  updatedAt?: string;
}

export interface MetricsSummary {
  activeUsers: number;
  totalUsers: number;
  totalContent: number;
  totalRevenue: number;
  avgOrderValue: number;
  conversionRate: number;
}

export interface MetricsSeries {
  labels: string[];
  signups: number[];
  sales: number[];
  activeUsers: number[];
}

export interface MetricsSnapshot {
  summary: MetricsSummary;
  series: MetricsSeries;
  topContent: ContentItem[];
}
