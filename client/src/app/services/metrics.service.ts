import { Injectable } from '@angular/core';
import { Observable, timeout } from 'rxjs';
import { ApiService } from './api.service';
import { MetricsSnapshot } from '../types';

@Injectable({ providedIn: 'root' })
export class MetricsService {
  constructor(private api: ApiService) {}

  getDashboard(): Observable<MetricsSnapshot> {
    return this.api.get<MetricsSnapshot>('/api/metrics/dashboard').pipe(timeout(6000));
  }
}
