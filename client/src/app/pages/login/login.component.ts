import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { API_BASE_URL } from '../../config';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  loading = false;
  error = '';
  ssoUrl = `${API_BASE_URL}/api/auth/sso/login`;
  form = new FormBuilder().group({
    email: ['admin@smartwnnr.dev', [Validators.required, Validators.email]],
    password: ['Admin@123', [Validators.required, Validators.minLength(6)]]
  });

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    if (this.form.invalid) {
      this.error = 'Please enter a valid email and password.';
      return;
    }

    this.loading = true;
    this.error = '';
    const { email, password } = this.form.value;

    this.auth.login(email ?? '', password ?? '').subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Unable to sign in. Please try again.';
      }
    });
  }
}
