/**
 * FoodBridge — Development Only Guard
 *
 * Task: FE-006.13
 *
 * Prevents development reference pages from being
 * matched outside the mock-enabled development environment.
 */

import { inject } from '@angular/core';

import {
    type CanMatchFn,
    Router
} from '@angular/router';

import {
    AppConfigService
} from '../config/app-config.service';


export const developmentOnlyGuard: CanMatchFn = () => {

    const config = inject(AppConfigService);

    const router = inject(Router);


    const allowed =

        !config.isProduction &&

        config.environmentName === 'development' &&

        config.useMockApi;


    return allowed

        ? true

        : router.createUrlTree(['/unauthorized']);

};
