import type { Routes } from '@angular/router';

import {
    placeholderRoute,
} from '../../core/config/route-factory';

export const ERROR_ROUTES: Routes = [

    // 403 - Access Denied
    placeholderRoute(
        'unauthorized',
        'Access Denied',
        '403 - Unauthorized',
        'You do not have permission to access this resource.',
    ),

    // Offline / Network Unavailable
    placeholderRoute(
        'offline',
        'You Are Offline',
        'Network Status',
        'Check your internet connection before continuing.',
    ),

    // 500 - Internal Server Error
    placeholderRoute(
        'server-error',
        'Something Went Wrong',
        '500 - Server Error',
        'The requested operation could not be completed.',
    ),

    // 404 - Page Not Found
    // IMPORTANT: Always keep this route last.
    placeholderRoute(
        '**',
        'Page Not Found',
        '404 - Not Found',
        'The requested page does not exist.',
    ),

];