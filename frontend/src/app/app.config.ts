/**
 * FoodBridge Application Configuration
 *
 * Task: FE-004
 * Updated: FE-005.14
 */

import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';

import {
  provideRouter,
  withInMemoryScrolling,
} from '@angular/router';

import {
  routes,
} from './app.routes';

import {
  provideFoodBridgeHttp,
} from './core/config/http.providers';

import { ThemeService } from
  './core/services/theme/theme.service';

export const appConfig: ApplicationConfig = {

  providers: [

    provideBrowserGlobalErrorListeners(),

    provideRouter(

      routes,

      withInMemoryScrolling({

        scrollPositionRestoration:
          'enabled',

        anchorScrolling:
          'enabled',

      }),

    ),
    provideAppInitializer(() => {

      inject(ThemeService).initialize();

    }),

    provideFoodBridgeHttp(),

  ],

};