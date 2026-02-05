import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { UsersComponent } from './pages/users/users.component';
import { ContentComponent } from './pages/content/content.component';
import { ShellComponent } from './layout/shell/shell.component';
import { SsoCallbackComponent } from './pages/sso-callback/sso-callback.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'sso/callback', component: SsoCallbackComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', component: DashboardComponent },
      { path: 'users', component: UsersComponent },
      { path: 'content', component: ContentComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];
