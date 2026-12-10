/**
 * ============================================================
 * FOODBRIDGE — EARLY THEME INITIALIZATION
 * ============================================================
 *
 * Task: FE-006.09.1
 *
 * Runs before Angular bootstraps.
 *
 * Keep the storage key and supported preferences synchronized
 * with src/app/core/models/theme/theme.model.ts.
 *
 * ============================================================
 */

(function () {

    'use strict';

    var STORAGE_KEY = 'foodbridge.theme.preference';

    var preference = 'system';


    try {

        var storedPreference =
            window.localStorage.getItem(STORAGE_KEY);

        if (
            storedPreference === 'light' ||
            storedPreference === 'dark' ||
            storedPreference === 'system'
        ) {

            preference = storedPreference;

        }

    } catch {

        // Continue with the system preference.

    }


    var systemDark = false;

    if (typeof window.matchMedia === 'function') {

        systemDark = window.matchMedia(
            '(prefers-color-scheme: dark)'
        ).matches;

    }


    var resolvedTheme = preference === 'system'

        ? (systemDark ? 'dark' : 'light')

        : preference;


    document.documentElement.setAttribute(
        'data-theme',
        resolvedTheme
    );

})();
