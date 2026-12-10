/**
 * FoodBridge — Development Routes
 *
 * Task: FE-006.13
 */

import { type Routes } from '@angular/router';

import {
    developmentOnlyGuard
} from '../../core/guards/development-only.guard';


export const DEV_ROUTES: Routes = [

    {
        path: 'design-system',

        title: 'Design System | FoodBridge Development',

        canMatch: [developmentOnlyGuard],

        loadComponent: () =>
            import('./design-system/design-system')
                .then(module => module.DesignSystem)
    },

    {
        path: '',

        pathMatch: 'full',

        redirectTo: 'design-system'
    }

];
