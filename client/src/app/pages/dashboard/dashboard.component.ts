import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { MetricsService } from '../../services/metrics.service';
import { SocketService } from '../../services/socket.service';
import { MetricsSnapshot } from '../../types';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {
  metrics: MetricsSnapshot | null = null;
  lastUpdated = '';
  live = false;
  error = '';
  demoMode = false;
  private retryHandle: ReturnType<typeof setTimeout> | null = null;
  private initHandle: ReturnType<typeof setTimeout> | null = null;
  private failureCount = 0;

  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: []
  };

  barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: []
  };

  lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: { display: false }
      },
      y: {
        grid: { color: 'rgba(15, 27, 36, 0.08)' },
        ticks: { color: '#5c6b76' }
      }
    },
    plugins: {
      legend: { display: false }
    }
  };

  barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { display: false } },
      y: {
        grid: { color: 'rgba(15, 27, 36, 0.08)' },
        ticks: { color: '#5c6b76' }
      }
    },
    plugins: {
      legend: { display: false }
    }
  };

  constructor(private metricsService: MetricsService, private socket: SocketService) {}

  ngOnInit() {
    this.error = 'Live API connecting. Showing demo metrics.';
    this.applyFallback();
    this.loadMetrics();
    this.initHandle = setTimeout(() => {
      if (!this.metrics && !this.demoMode) {
        this.demoMode = true;
        this.error = 'Live API still connecting. Showing demo metrics.';
        this.applyFallback();
      }
    }, 8000);
    this.socket.on<MetricsSnapshot>('metrics:update', (snapshot) => {
      this.live = true;
      this.applyMetrics(snapshot);
    });
  }

  ngOnDestroy() {
    this.socket.disconnect();
    if (this.retryHandle) {
      clearTimeout(this.retryHandle);
    }
    if (this.initHandle) {
      clearTimeout(this.initHandle);
    }
  }

  loadMetrics() {
    this.metricsService.getDashboard().subscribe({
      next: (snapshot) => {
        this.error = '';
        this.demoMode = false;
        this.failureCount = 0;
        if (this.initHandle) {
          clearTimeout(this.initHandle);
          this.initHandle = null;
        }
        if (this.retryHandle) {
          clearTimeout(this.retryHandle);
          this.retryHandle = null;
        }
        this.applyMetrics(snapshot);
      },
      error: () => {
        this.live = false;
        this.failureCount += 1;
        this.lastUpdated = 'API offline';
        this.error = 'Unable to reach analytics service. Retrying…';
        if (this.failureCount >= 2 && !this.demoMode) {
          this.error = 'Live API unavailable. Showing demo metrics.';
          this.applyFallback();
        }
        if (!this.retryHandle) {
          this.retryHandle = setTimeout(() => {
            this.retryHandle = null;
            this.loadMetrics();
          }, 5000);
        }
      }
    });
  }

  private applyMetrics(snapshot: MetricsSnapshot) {
    this.metrics = snapshot;
    this.lastUpdated = new Date().toLocaleTimeString();

    this.lineChartData = {
      labels: snapshot.series.labels,
      datasets: [
        {
          data: snapshot.series.activeUsers,
          borderColor: '#2ec4b6',
          backgroundColor: 'rgba(46, 196, 182, 0.12)',
          tension: 0.4,
          fill: true
        },
        {
          data: snapshot.series.signups,
          borderColor: '#ff6f3c',
          backgroundColor: 'rgba(255, 111, 60, 0.15)',
          tension: 0.3,
          fill: true
        }
      ]
    };

    this.barChartData = {
      labels: snapshot.series.labels,
      datasets: [
        {
          data: snapshot.series.sales,
          backgroundColor: 'rgba(255, 183, 77, 0.7)',
          borderRadius: 8,
          borderSkipped: false
        }
      ]
    };
  }

  private applyFallback() {
    this.demoMode = true;
    this.live = false;
    this.applyMetrics(this.buildFallbackSnapshot());
    this.lastUpdated = 'Demo data';
  }

  private buildFallbackSnapshot(): MetricsSnapshot {
    const labels = Array.from({ length: 14 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (13 - index));
      return date.toISOString().slice(0, 10);
    });

    return {
      summary: {
        activeUsers: 214,
        totalUsers: 1260,
        totalContent: 38,
        totalRevenue: 54280,
        avgOrderValue: 226,
        conversionRate: 17
      },
      series: {
        labels,
        signups: labels.map((_label, idx) => 12 + Math.round(Math.sin(idx / 2) * 6 + idx * 0.6)),
        sales: labels.map((_label, idx) => 1200 + Math.round(Math.cos(idx / 2) * 180 + idx * 35)),
        activeUsers: labels.map((_label, idx) => 180 + Math.round(Math.sin(idx / 3) * 22 + idx * 2.3))
      },
      topContent: [
        { _id: 'demo1', title: 'Quarterly Revenue Brief', status: 'published', views: 1420 },
        { _id: 'demo2', title: 'Retention Risk Watchlist', status: 'published', views: 980 },
        { _id: 'demo3', title: 'Pipeline Health Summary', status: 'draft', views: 640 },
        { _id: 'demo4', title: 'Expansion Readiness', status: 'published', views: 1110 },
        { _id: 'demo5', title: 'Onboarding Journey Map', status: 'archived', views: 460 }
      ]
    };
  }
}
