import type { Routes } from '@angular/router';

import {
    portalPreviewGuard,
} from './core/guards/portal-preview.guard';

import {
    ERROR_ROUTES,
} from './features/errors/errors.routes';
import { environment } from '../environments/environment';

import {
    developmentOnlyGuard
} from './core/guards/development-only.guard';

import {
    DEVELOPMENT_ROUTES
} from './core/config/development.routes';
/**
 * FoodBridge Global Application Routes
 *
 * FE-004 - Global Routing and Application Configuration
 *
 * Routing architecture:
 * - Public website
 * - Authentication
 * - Admin portal
 * - Donor portal
 * - NGO portal
 * - Collector portal
 * - Centralized error routes
 */

export const routes: Routes = [


    // Development-only routes
    ...DEVELOPMENT_ROUTES,


    // ==========================================
    // AUTHENTICATION ROUTES
    // ==========================================

    {
        path: 'auth',

        loadComponent: () =>
            import(
                './layouts/auth-layout/auth-layout'
            ).then(module => module.AuthLayout),

        loadChildren: () =>
            import(
                './features/auth/auth.routes'
            ).then(module => module.AUTH_ROUTES),
    },

    // ==========================================
    // ADMIN PORTAL
    // ==========================================

    {
        path: 'admin',

        canActivate: [portalPreviewGuard],

        data: {
            role: 'ADMIN',
        },

        loadComponent: () =>
            import(
                './layouts/dashboard-layout/dashboard-layout'
            ).then(module => module.DashboardLayout),

        loadChildren: () =>
            import(
                './features/admin/admin.routes'
            ).then(module => module.ADMIN_ROUTES),
    },

    // ==========================================
    // DONOR PORTAL
    // ==========================================

    {
        path: 'donor',

        canActivate: [portalPreviewGuard],

        data: {
            role: 'DONOR',
        },

        loadComponent: () =>
            import(
                './layouts/dashboard-layout/dashboard-layout'
            ).then(module => module.DashboardLayout),

        loadChildren: () =>
            import(
                './features/donor/donor.routes'
            ).then(module => module.DONOR_ROUTES),
    },

    // ==========================================
    // NGO PORTAL
    // ==========================================

    {
        path: 'ngo',

        canActivate: [portalPreviewGuard],

        data: {
            role: 'NGO',
        },

        loadComponent: () =>
            import(
                './layouts/dashboard-layout/dashboard-layout'
            ).then(module => module.DashboardLayout),

        loadChildren: () =>
            import(
                './features/ngo/ngo.routes'
            ).then(module => module.NGO_ROUTES),
    },

    // ==========================================
    // COLLECTOR PORTAL
    // ==========================================

    {
        path: 'collector',

        canActivate: [portalPreviewGuard],

        data: {
            role: 'COLLECTOR',
        },

        loadComponent: () =>
            import(
                './layouts/collector-layout/collector-layout'
            ).then(module => module.CollectorLayout),

        loadChildren: () =>
            import(
                './features/collector/collector.routes'
            ).then(module => module.COLLECTOR_ROUTES),
    },

    // ==========================================
    // PUBLIC WEBSITE
    // ==========================================

    {
        path: '',

        loadComponent: () =>
            import(
                './layouts/public-layout/public-layout'
            ).then(module => module.PublicLayout),

        loadChildren: () =>
            import(
                './features/public/public.routes'
            ).then(module => module.PUBLIC_ROUTES),
    },

    // ==========================================
    // GLOBAL ERROR ROUTES
    // ==========================================

    // IMPORTANT:
    // ERROR_ROUTES contains the wildcard route.
    // It must remain at the end of this array.

    ...ERROR_ROUTES,

];