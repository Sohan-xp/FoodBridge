import type { Routes } from '@angular/router';

import {
    placeholderRoute,
} from '../../core/config/route-factory';

const section = 'NGO Portal';

export const NGO_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },

    // NGO Dashboard
    placeholderRoute(
        'dashboard',
        'NGO Dashboard',
        section,
        'Manage food rescue and distribution activities.',
    ),

    // NGO Verification
    placeholderRoute(
        'verification',
        'NGO Verification',
        section,
        'Submit documents and review verification status.',
    ),

    // Discover Nearby Food
    placeholderRoute(
        'discover',
        'Discover Nearby Food',
        section,
        'Find available food donations in your area.',
    ),

    // Available Donation Details
    placeholderRoute(
        'discover/:id',
        'Available Donation',
        section,
        'Review a food donation before requesting portions.',
    ),

    // Food Donation Requests
    placeholderRoute(
        'requests',
        'My Food Requests',
        section,
        'Track food donation requests.',
    ),

    // Approved Allocations
    placeholderRoute(
        'allocations',
        'Approved Allocations',
        section,
        'Manage allocated food portions.',
    ),

    // Collector Management
    placeholderRoute(
        'collectors',
        'Collector Management',
        section,
        'Invite and manage authorized collectors.',
    ),

    // Pickup Scheduling
    placeholderRoute(
        'pickups',
        'Pickup Scheduling',
        section,
        'Coordinate food collection.',
    ),

    // Food Distribution
    placeholderRoute(
        'distribution',
        'Food Distribution',
        section,
        'Submit distribution records and evidence.',
    ),

    // Impact Reports
    placeholderRoute(
        'reports',
        'Impact Reports',
        section,
        'Review your organization’s food rescue impact.',
    ),

    // Organization Profile
    placeholderRoute(
        'profile',
        'Organization Profile',
        section,
        'Manage NGO information.',
    ),
];