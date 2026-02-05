import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { User } from '../../types';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss'
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  loading = false;
  filter = '';
  error = '';
  demoMode = false;

  roles: User['role'][] = ['admin', 'manager', 'analyst', 'viewer'];
  statuses: User['status'][] = ['active', 'pending', 'disabled'];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.users = this.buildFallbackUsers();
    this.demoMode = true;
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.error = '';
    this.api.get<{ users: User[] }>('/api/users').subscribe({
      next: (response) => {
        if (Array.isArray(response.users) && response.users.length > 0) {
          this.users = response.users;
          this.demoMode = false;
        } else if (!Array.isArray(response.users)) {
          this.error = 'User list was unavailable. Showing demo list.';
          this.users = this.buildFallbackUsers();
          this.demoMode = true;
        }
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load users. Showing demo list.';
        this.users = this.buildFallbackUsers();
        this.demoMode = true;
        this.loading = false;
      }
    });
  }

  updateUser(user: User, field: 'role' | 'status', value: string) {
    this.api.patch<{ user: User }>(`/api/users/${user._id}`, { [field]: value }).subscribe({
      next: (response) => {
        this.users = this.users.map((item) => (item._id === user._id ? response.user : item));
      }
    });
  }

  get filteredUsers() {
    if (!this.filter) return this.users;
    const term = this.filter.toLowerCase();
    return this.users.filter(
      (user) =>
        user.name?.toLowerCase().includes(term) || user.email?.toLowerCase().includes(term)
    );
  }

  private buildFallbackUsers(): User[] {
    const now = new Date().toISOString();
    return [
      {
        _id: 'demo-1',
        name: 'Ava Mitchell',
        email: 'ava@smartwnnr.dev',
        role: 'manager',
        status: 'active',
        createdAt: now,
        lastLogin: now
      },
      {
        _id: 'demo-2',
        name: 'Noah Brooks',
        email: 'noah@smartwnnr.dev',
        role: 'analyst',
        status: 'active',
        createdAt: now,
        lastLogin: now
      },
      {
        _id: 'demo-3',
        name: 'Mila Ortiz',
        email: 'mila@smartwnnr.dev',
        role: 'viewer',
        status: 'active',
        createdAt: now
      },
      {
        _id: 'demo-4',
        name: 'Liam Carter',
        email: 'liam@smartwnnr.dev',
        role: 'viewer',
        status: 'pending',
        createdAt: now
      },
      {
        _id: 'demo-5',
        name: 'Zara Singh',
        email: 'zara@smartwnnr.dev',
        role: 'analyst',
        status: 'active',
        createdAt: now
      }
    ];
  }
}
