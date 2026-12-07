import type { Routes } from '@angular/router';

import {
    placeholderRoute,
} from '../../core/config/route-factory';

const section = 'Donor Portal';

export const DONOR_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },

    // Donor Dashboard
    placeholderRoute(
        'dashboard',
        'Donor Dashboard',
        section,
        'Manage your food donations and activities.',
    ),

    // Create Donation
    placeholderRoute(
        'donations/create',
        'Create Donation',
        section,
        'Publish a new surplus food listing.',
    ),

    // Edit Donation
    placeholderRoute(
        'donations/:id/edit',
        'Edit Donation',
        section,
        'Update an existing food donation.',
    ),

    // Donation Details
    placeholderRoute(
        'donations/:id',
        'Donation Details',
        section,
        'Review food listing information.',
    ),

    // Donation Management
    placeholderRoute(
        'donations',
        'My Donations',
        section,
        'Manage your published food donations.',
    ),

    // NGO Requests
    placeholderRoute(
        'requests',
        'NGO Requests',
        section,
        'Review requests submitted by NGOs.',
    ),

    // Food Allocations
    placeholderRoute(
        'allocations',
        'Food Allocations',
        section,
        'Manage approved food quantities.',
    ),

    // Pickup Management
    placeholderRoute(
        'pickups',
        'Pickup Management',
        section,
        'Track scheduled food collection.',
    ),

    // Donation History
    placeholderRoute(
        'history',
        'Donation History',
        section,
        'Review your completed donations.',
    ),

    // Donor Profile
    placeholderRoute(
        'profile',
        'Donor Profile',
        section,
        'Manage your account information.',
    ),
];