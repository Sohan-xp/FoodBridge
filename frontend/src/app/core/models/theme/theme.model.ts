/**
 * FoodBridge — Theme Models
 *
 * Task: FE-006.09.1
 */

export const THEME_PREFERENCES = [
    'light',
    'dark',
    'system'
] as const;


export type ThemePreference =
    typeof THEME_PREFERENCES[number];


export type ResolvedTheme =
    'light' | 'dark';


export const DEFAULT_THEME_PREFERENCE:
    ThemePreference = 'system';


export const THEME_STORAGE_KEY =
    'foodbridge.theme.preference';


export const SYSTEM_THEME_QUERY =
    '(prefers-color-scheme: dark)';


export function isThemePreference(
    value: unknown
): value is ThemePreference {

    return value === 'light' ||
        value === 'dark' ||
        value === 'system';

}


export function normalizeThemePreference(
    value: unknown
): ThemePreference {

    return isThemePreference(value)
        ? value
        : DEFAULT_THEME_PREFERENCE;

}


export function resolveTheme(
    preference: ThemePreference,
    systemDark: boolean
): ResolvedTheme {

    if (preference === 'system') {

        return systemDark
            ? 'dark'
            : 'light';

    }

    return preference;

}
