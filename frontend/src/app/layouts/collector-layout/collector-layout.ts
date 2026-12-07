import { Component } from '@angular/core';

import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';

import {
  PORTAL_NAVIGATION,
} from '../../core/config/navigation.config';

@Component({
  selector: 'app-collector-layout',

  standalone: true,

  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
  ],

  templateUrl: './collector-layout.html',

  styleUrl: './collector-layout.scss',
})
export class CollectorLayout {
  protected readonly navigation =
    PORTAL_NAVIGATION.COLLECTOR;
}