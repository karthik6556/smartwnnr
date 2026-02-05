import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss'
})
export class ShellComponent {
  navOpen = signal(false);

  navItems = [
    { label: 'Dashboard', route: '/', icon: 'DB' },
    { label: 'Users', route: '/users', icon: 'US' },
    { label: 'Content', route: '/content', icon: 'CT' }
  ];

  constructor(public auth: AuthService, private router: Router) {}

  toggleNav() {
    this.navOpen.update((open) => !open);
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
