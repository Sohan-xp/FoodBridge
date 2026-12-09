/**
 * FoodBridge Mock Permission Utilities
 *
 * Task: FE-005.10
 */

import type {
    AuthenticatedUser,
    NgoOrganization,
    Permission,
    UserRole,
} from '../../core/models';

import {
    API_ERROR_CODES,
} from '../../core/models';

import {
    getRolePermissions,
    PERMISSIONS,
} from '../../core/models/user/permission.model';

import {
    MockDatabaseError,
} from './mock-database-error';


/**
 * Permissions available to NGOs
 * awaiting successful verification.
 */
export const MOCK_UNVERIFIED_NGO_PERMISSIONS:
    readonly Permission[] = [

        PERMISSIONS.PROFILE_VIEW,

        PERMISSIONS.PROFILE_UPDATE,

        PERMISSIONS.NOTIFICATIONS_VIEW,

        PERMISSIONS.NOTIFICATIONS_MANAGE,

        PERMISSIONS.NGO_DASHBOARD_VIEW,

        PERMISSIONS.NGO_PROFILE_MANAGE,

        PERMISSIONS.NGO_VERIFICATION_SUBMIT,

    ];


/**
 * Resolves effective permissions from
 * current role, account and NGO state.
 */
export function resolveMockPermissions(
    user: AuthenticatedUser,
    ngo?: NgoOrganization,
): Permission[] {

    if (

        user.status !== 'ACTIVE' ||

        !user.emailVerified

    ) {

        return [];

    }


    const rolePermissions =
        new Set<Permission>(

            getRolePermissions(user.role),

        );


    const permissions = [...new Set(

        user.permissions.filter(
            permission =>
                rolePermissions.has(permission),
        ),

    )];


    if (user.role === 'NGO') {

        if (

            !ngo ||

            ngo.status !== 'ACTIVE'

        ) {

            return [];

        }


        if (ngo.verificationStatus !== 'APPROVED') {

            const restrictedPermissions =
                new Set<Permission>(

                    MOCK_UNVERIFIED_NGO_PERMISSIONS,

                );

            return permissions.filter(
                permission =>
                    restrictedPermissions.has(permission),
            );

        }

    }


    if (user.role === 'COLLECTOR') {

        if (

            !ngo ||

            ngo.status !== 'ACTIVE' ||

            ngo.verificationStatus !== 'APPROVED'

        ) {

            return [];

        }

    }

    return permissions;

}


/**
 * Returns a fresh authenticated user snapshot
 * containing the current effective permissions.
 */
export function withMockEffectivePermissions(
    user: AuthenticatedUser,
    ngo?: NgoOrganization,
): AuthenticatedUser {

    return {

        ...user,

        permissions:
            resolveMockPermissions(
                user,
                ngo,
            ),

    };

}


export function hasMockPermission(
    user: AuthenticatedUser,
    permission: Permission,
): boolean {

    return user.permissions.includes(
        permission,
    );

}


export function hasAllMockPermissions(
    user: AuthenticatedUser,
    permissions: readonly Permission[],
): boolean {

    return permissions.every(
        permission =>
            hasMockPermission(
                user,
                permission,
            ),
    );

}


export function assertMockPermission(
    user: AuthenticatedUser,
    permission: Permission,
): void {

    if (!hasMockPermission(
        user,
        permission,
    )) {

        throw new MockDatabaseError(

            API_ERROR_CODES.ACCESS_DENIED,

            'You do not have permission to perform this operation.',

            403,

        );

    }

}


export function assertMockRole(
    user: AuthenticatedUser,
    allowedRoles: readonly UserRole[],
): void {

    if (!allowedRoles.includes(user.role)) {

        throw new MockDatabaseError(

            API_ERROR_CODES.ROLE_NOT_ALLOWED,

            'Your role cannot perform this operation.',

            403,

        );

    }

}
