import type { Routes } from '@angular/router';

import {
    placeholderRoute,
} from '../../core/config/route-factory';

export const PUBLIC_ROUTES: Routes = [
    placeholderRoute(
        '',
        'Welcome to FoodBridge',
        'Food Rescue Platform',
        'Connecting surplus food donors with verified NGOs.',
    ),

    placeholderRoute(
        'about',
        'About FoodBridge',
        'Public Website',
        'Learn about our mission, vision and objectives.',
    ),

    placeholderRoute(
        'how-it-works',
        'How It Works',
        'Public Website',
        'Explore the complete food donation lifecycle.',
    ),

    placeholderRoute(
        'contact',
        'Contact Us',
        'Public Website',
        'Connect with the FoodBridge team.',
    ),

    placeholderRoute(
        'faq',
        'Frequently Asked Questions',
        'Public Website',
        'Find answers to common questions.',
    ),

    placeholderRoute(
        'privacy',
        'Privacy Policy',
        'Public Website',
        'FoodBridge privacy information.',
    ),

    placeholderRoute(
        'terms',
        'Terms and Conditions',
        'Public Website',
        'FoodBridge platform terms.',
    ),
];