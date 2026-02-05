import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../types';

@Component({
  selector: 'app-sso-callback',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sso-callback.component.html',
  styleUrl: './sso-callback.component.scss'
})
export class SsoCallbackComponent implements OnInit {
  message = 'Completing your SSO login...';

  constructor(private route: ActivatedRoute, private router: Router, private auth: AuthService) {}

  ngOnInit() {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.message = 'SSO token was not provided.';
      return;
    }

    const user = this.decodeUser(token);
    if (!user) {
      this.message = 'Unable to read SSO token.';
      return;
    }

    this.auth.setSession(token, user);
    this.router.navigate(['/']);
  }

  private decodeUser(token: string): User | null {
    try {
      const payload = token.split('.')[1];
      let padded = payload.replace(/-/g, '+').replace(/_/g, '/');
      const pad = padded.length % 4;
      if (pad) {
        padded += '='.repeat(4 - pad);
      }
      const decoded = JSON.parse(atob(padded));
      return {
        _id: decoded.id,
        name: decoded.name || 'SSO User',
        email: decoded.email || 'sso@smartwnnr.dev',
        role: decoded.role || 'viewer',
        status: 'active'
      };
    } catch (error) {
      return null;
    }
  }
}
