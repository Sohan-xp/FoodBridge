/**
 * ============================================================
 * FOODBRIDGE — THEME SERVICE
 * ============================================================
 *
 * Task: FE-006.09.1
 *
 * Responsibilities:
 *
 * - Manage Light, Dark and System preferences.
 * - Resolve the active application theme.
 * - Persist appearance preferences.
 * - Follow operating system theme changes.
 * - Synchronize preferences across browser tabs.
 * - Update the document theme attribute.
 *
 * ============================================================
 */

import {
    computed,
    DestroyRef,
    inject,
    Injectable,
    PLATFORM_ID,
    signal
} from '@angular/core';

import {
    DOCUMENT,
    isPlatformBrowser
} from '@angular/common';

import {
    DEFAULT_THEME_PREFERENCE,
    isThemePreference,
    normalizeThemePreference,
    resolveTheme,
    SYSTEM_THEME_QUERY,
    THEME_STORAGE_KEY,
    type ResolvedTheme,
    type ThemePreference
} from '../../models/theme/theme.model';


@Injectable({
    providedIn: 'root'
})
export class ThemeService {

    private readonly document = inject(DOCUMENT);

    private readonly platformId = inject(PLATFORM_ID);

    private readonly destroyRef = inject(DestroyRef);


    private readonly preferenceState =
        signal<ThemePreference>(
            DEFAULT_THEME_PREFERENCE
        );


    private readonly systemDarkState =
        signal(false);


    private initialized = false;

    private mediaQuery: MediaQueryList | null = null;


    /**
     * User-selected appearance preference.
     */

    readonly preference =
        this.preferenceState.asReadonly();


    /**
     * Current operating system appearance preference.
     */

    readonly systemDark =
        this.systemDarkState.asReadonly();


    /**
     * Actual theme applied to the application.
     */

    readonly resolvedTheme = computed<ResolvedTheme>(
        () => resolveTheme(
            this.preferenceState(),
            this.systemDarkState()
        )
    );


    readonly isDark = computed(
        () => this.resolvedTheme() === 'dark'
    );


    /**
     * Initialize once during application startup.
     */

    initialize(): void {

        if (this.initialized) {
            return;
        }

        if (!isPlatformBrowser(this.platformId)) {
            return;
        }

        const windowRef = this.document.defaultView;

        if (!windowRef) {
            return;
        }

        this.initialized = true;


        /* Resolve the system appearance preference. */

        if (typeof windowRef.matchMedia === 'function') {

            this.mediaQuery = windowRef.matchMedia(
                SYSTEM_THEME_QUERY
            );

            this.systemDarkState.set(
                this.mediaQuery.matches
            );

        }


        /* Restore the user's saved preference. */

        this.preferenceState.set(
            this.readStoredPreference()
        );


        /* Apply the initial resolved theme. */

        this.applyTheme();


        /* Follow live system appearance changes. */

        this.mediaQuery?.addEventListener(
            'change',
            this.handleSystemThemeChange
        );


        /* Synchronize appearance across browser tabs. */

        windowRef.addEventListener(
            'storage',
            this.handleStorageChange
        );


        /* Remove listeners when the injector is destroyed. */

        this.destroyRef.onDestroy(() => {

            this.mediaQuery?.removeEventListener(
                'change',
                this.handleSystemThemeChange
            );

            windowRef.removeEventListener(
                'storage',
                this.handleStorageChange
            );

            this.mediaQuery = null;

            this.initialized = false;

        });

    }


    /**
     * Change and persist the selected preference.
     */

    setPreference(
        preference: ThemePreference
    ): void {

        if (!isThemePreference(preference)) {
            return;
        }

        this.initialize();

        this.preferenceState.set(preference);

        this.writeStoredPreference(preference);

        this.applyTheme();

    }


    /**
     * Switch between the currently resolved theme
     * and its opposite.
     *
     * An explicit Light or Dark preference is saved.
     */

    toggleTheme(): void {

        this.initialize();

        this.setPreference(
            this.isDark() ? 'light' : 'dark'
        );

    }


    /**
     * Return to automatic system appearance.
     */

    useSystemTheme(): void {

        this.setPreference('system');

    }


    /**
     * Handle operating system appearance changes.
     */

    private readonly handleSystemThemeChange = (
        event: MediaQueryListEvent
    ): void => {

        this.systemDarkState.set(event.matches);

        if (this.preferenceState() === 'system') {

            this.applyTheme();

        }

    };


    /**
     * Handle preference updates from another tab.
     */

    private readonly handleStorageChange = (
        event: StorageEvent
    ): void => {

        const windowRef = this.document.defaultView;

        if (!windowRef) {
            return;
        }

        try {

            if (
                event.storageArea !==
                windowRef.localStorage
            ) {
                return;
            }

        } catch {

            return;

        }


        if (
            event.key !== THEME_STORAGE_KEY &&
            event.key !== null
        ) {
            return;
        }


        this.preferenceState.set(
            this.readStoredPreference()
        );

        this.applyTheme();

    };


    /**
     * Read preference safely.
     *
     * Storage may be unavailable in restricted
     * browser environments.
     */

    private readStoredPreference():
        ThemePreference {

        if (!isPlatformBrowser(this.platformId)) {

            return DEFAULT_THEME_PREFERENCE;

        }

        try {

            const value = this.document
                .defaultView
                ?.localStorage
                .getItem(THEME_STORAGE_KEY);

            return normalizeThemePreference(value);

        } catch {

            return DEFAULT_THEME_PREFERENCE;

        }

    }


    /**
     * Persist only the non-sensitive theme preference.
     */

    private writeStoredPreference(
        preference: ThemePreference
    ): void {

        if (!isPlatformBrowser(this.platformId)) {
            return;
        }

        try {

            this.document
                .defaultView
                ?.localStorage
                .setItem(
                    THEME_STORAGE_KEY,
                    preference
                );

        } catch {

            // Theme switching remains functional
            // for the current session.

        }

    }


    /**
     * Apply the resolved theme to the root document.
     */

    private applyTheme(): void {

        if (!isPlatformBrowser(this.platformId)) {
            return;
        }

        this.document.documentElement.setAttribute(
            'data-theme',
            this.resolvedTheme()
        );

    }

}
