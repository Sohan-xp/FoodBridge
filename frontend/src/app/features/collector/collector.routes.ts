import type { Routes } from '@angular/router';

import {
    placeholderRoute,
} from '../../core/config/route-factory';

const section = 'Collector Portal';

export const COLLECTOR_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },

    // Collector Dashboard
    placeholderRoute(
        'dashboard',
        'Collector Dashboard',
        section,
        'Manage your assigned food collection tasks.',
    ),

    // Assigned Pickups
    placeholderRoute(
        'assignments',
        'Assigned Pickups',
        section,
        'View assigned food collection schedules.',
    ),

    // Pickup Details
    placeholderRoute(
        'assignments/:id',
        'Pickup Details',
        section,
        'Review collection and donor information.',
    ),

    // Food Inspection
    placeholderRoute(
        'inspection/:id',
        'Food Inspection',
        section,
        'Complete the food safety inspection checklist.',
    ),

    // OTP Handover Verification
    placeholderRoute(
        'handover/:id',
        'OTP Handover',
        section,
        'Verify the food collection handover.',
    ),

    // Food Transportation
    placeholderRoute(
        'transportation/:id',
        'Transportation',
        section,
        'Update food transportation status.',
    ),

    // Collection History
    placeholderRoute(
        'history',
        'Collection History',
        section,
        'Review previous collection assignments.',
    ),

    // Collector Profile
    placeholderRoute(
        'profile',
        'Collector Profile',
        section,
        'Manage your collector account.',
    ),
];