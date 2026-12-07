import { inject } from '@angular/core';

import {
    CanActivateFn,
    Router,
} from '@angular/router';

import {
    AppConfigService,
} from '../config/app-config.service';

/**
 * FoodBridge Portal Preview Guard
 *
 * Temporary development-only route restriction.
 *
 * Allows portal previews when:
 * - Production mode is disabled.
 * - The Mock API is enabled.
 *
 * This guard will be replaced by actual
 * authentication and authorization guards.
 */

export const portalPreviewGuard: CanActivateFn = () => {

    const config = inject(AppConfigService);

    const router = inject(Router);

    const previewAllowed =
        !config.isProduction &&
        config.useMockApi;

    if (previewAllowed) {
        return true;
    }

    return router.createUrlTree([
        '/unauthorized',
    ]);

};