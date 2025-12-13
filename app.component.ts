
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreService } from './services/store.service';
import { LoginComponent } from './components/login.component';
import { SuperAdminComponent } from './components/super-admin.component';
import { SchoolDashboardComponent } from './components/school-dashboard.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, LoginComponent, SuperAdminComponent, SchoolDashboardComponent],
  template: `
    @if (!store.currentUser()) {
      <app-login />
    } @else {
      @switch (store.currentUser()?.role) {
        @case ('SUPER_ADMIN') {
          <app-super-admin />
        }
        @default {
          <app-school-dashboard />
        }
      }
    }
  `
})
export class AppComponent {
  store = inject(StoreService);
}
