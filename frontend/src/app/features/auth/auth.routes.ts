import type { Routes } from '@angular/router';

import {
    placeholderRoute,
} from '../../core/config/route-factory';

export const AUTH_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
    },

    placeholderRoute(
        'login',
        'Login',
        'Authentication',
        'Sign in to your FoodBridge account.',
    ),

    placeholderRoute(
        'register/donor',
        'Donor Registration',
        'Authentication',
        'Create a food donor account.',
    ),

    placeholderRoute(
        'register/ngo',
        'NGO Registration',
        'Authentication',
        'Register your nonprofit organization.',
    ),

    placeholderRoute(
        'forgot-password',
        'Forgot Password',
        'Authentication',
        'Recover access to your account.',
    ),

    placeholderRoute(
        'reset-password',
        'Reset Password',
        'Authentication',
        'Create a new account password.',
    ),

    placeholderRoute(
        'verify-email',
        'Verify Email',
        'Authentication',
        'Verify your registered email address.',
    ),

    placeholderRoute(
        'accept-invitation',
        'Accept Invitation',
        'Authentication',
        'Join an authorized NGO as a collector.',
    ),
];