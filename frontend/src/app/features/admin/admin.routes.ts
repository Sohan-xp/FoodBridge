import type { Routes } from '@angular/router';

import {
    placeholderRoute,
} from '../../core/config/route-factory';

const section = 'Admin Portal';

export const ADMIN_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },

    placeholderRoute(
        'dashboard',
        'Admin Dashboard',
        section,
        'Monitor FoodBridge platform activities.',
    ),

    placeholderRoute(
        'ngo-verification',
        'NGO Verification',
        section,
        'Review NGO registration and verification applications.',
    ),

    placeholderRoute(
        'users',
        'User Management',
        section,
        'Manage platform users and account statuses.',
    ),

    placeholderRoute(
        'donations',
        'Donation Monitoring',
        section,
        'Monitor food listings and donation lifecycles.',
    ),

    placeholderRoute(
        'disputes',
        'Dispute Management',
        section,
        'Review reported incidents and disputes.',
    ),

    placeholderRoute(
        'audit-logs',
        'Audit Logs',
        section,
        'Review application activity records.',
    ),

    placeholderRoute(
        'reports',
        'Reports and Analytics',
        section,
        'Monitor platform activity and impact.',
    ),
];