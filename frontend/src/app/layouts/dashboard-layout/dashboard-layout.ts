import {
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';

import { toSignal } from '@angular/core/rxjs-interop';

import {
  PORTAL_LABELS,
  PORTAL_NAVIGATION,
  PortalRole,
} from '../../core/config/navigation.config';

@Component({
  selector: 'app-dashboard-layout',

  standalone: true,

  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
  ],

  templateUrl: './dashboard-layout.html',

  styleUrl: './dashboard-layout.scss',
})
export class DashboardLayout {
  private readonly route = inject(ActivatedRoute);

  private readonly routeData = toSignal(
    this.route.data,
    {
      initialValue: this.route.snapshot.data,
    },
  );

  protected readonly sidebarOpen = signal(false);

  protected readonly portalRole = computed<PortalRole>(
    () => this.routeData()['role'] as PortalRole,
  );

  protected readonly portalLabel = computed(
    () => PORTAL_LABELS[this.portalRole()],
  );

  protected readonly navigation = computed(
    () => PORTAL_NAVIGATION[this.portalRole()] ?? [],
  );

  protected toggleSidebar(): void {
    this.sidebarOpen.update(value => !value);
  }

  protected closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}