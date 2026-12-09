/**
 * FoodBridge User Role Models
 *
 * Task: FE-005.04
 *
 * Centralized user role definitions.
 */

export const USER_ROLES = {

    ADMIN: 'ADMIN',

    DONOR: 'DONOR',

    NGO: 'NGO',

    COLLECTOR: 'COLLECTOR',

} as const;


/**
 * Supported FoodBridge user roles.
 */
export type UserRole =
    typeof USER_ROLES[keyof typeof USER_ROLES];


/**
 * Human-readable role labels.
 */
export const USER_ROLE_LABELS:
    Readonly<Record<UserRole, string>> = {

    ADMIN: 'Administrator',

    DONOR: 'Food Donor',

    NGO: 'NGO',

    COLLECTOR: 'Collector',

};


/**
 * Default dashboard routes for each role.
 */
export const ROLE_DASHBOARD_ROUTES:
    Readonly<Record<UserRole, string>> = {

    ADMIN: '/admin/dashboard',

    DONOR: '/donor/dashboard',

    NGO: '/ngo/dashboard',

    COLLECTOR: '/collector/dashboard',

};


/**
 * Roles permitted to register publicly.
 *
 * Admin accounts are provisioned separately.
 * Collector accounts require an invitation.
 */
export type PublicRegistrationRole =
    | 'DONOR'
    | 'NGO';


export const PUBLIC_REGISTRATION_ROLES:
    readonly PublicRegistrationRole[] = [

        USER_ROLES.DONOR,

        USER_ROLES.NGO,

    ];


/**
 * Validates a runtime role value.
 */
export function isValidUserRole(
    value: unknown,
): value is UserRole {

    return (

        typeof value === 'string' &&

        Object.values(USER_ROLES).some(
            role => role === value,
        )

    );

}


/**
 * Returns the default dashboard for a role.
 */
export function getRoleDashboardRoute(
    role: UserRole,
): string {

    return ROLE_DASHBOARD_ROUTES[role];

}