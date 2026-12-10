/**
 * FoodBridge — Development Route Configuration
 *
 * Included only in development builds through
 * Angular environment-specific file replacement.
 */

import { type Routes } from '@angular/router';

import {
    developmentOnlyGuard
} from '../guards/development-only.guard';

export const DEVELOPMENT_ROUTES: Routes = [

    {
        path: 'dev',

        canMatch: [developmentOnlyGuard],

        loadChildren: () =>
            import('../../features/dev/dev.routes')
                .then(module => module.DEV_ROUTES)
    }

];