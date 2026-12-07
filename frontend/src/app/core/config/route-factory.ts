import type { Route } from '@angular/router';

export function placeholderRoute(
    path: string,
    pageTitle: string,
    section: string,
    description: string,
): Route {
    return {
        path,

        title: `${pageTitle} | FoodBridge`,

        loadComponent: () =>
            import(
                '../../shared/components/placeholder-page/placeholder-page'
            ).then(module => module.PlaceholderPage),

        data: {
            pageTitle,
            section,
            description,
        },
    };
}