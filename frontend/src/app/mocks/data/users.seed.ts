/**
 * FoodBridge User Seed Data
 *
 * Task: FE-005.08
 */

import type {
    AuthenticatedUser,
    UserRole,
} from '../../core/models';

import {
    getRolePermissions,
    PERMISSIONS,
} from '../../core/models/user/permission.model';

import type {
    MockCredential,
} from './mock-database.model';

import {
    seedEntity,
    seedTime,
} from './seed-utils';

import type {
    SeedContext,
} from './seed-utils';


export const MOCK_DEMO_PASSWORD =
    'FoodBridgeDemo@2026';


const UNVERIFIED_NGO_PERMISSIONS = [

    PERMISSIONS.PROFILE_VIEW,

    PERMISSIONS.PROFILE_UPDATE,

    PERMISSIONS.NOTIFICATIONS_VIEW,

    PERMISSIONS.NOTIFICATIONS_MANAGE,

    PERMISSIONS.NGO_DASHBOARD_VIEW,

    PERMISSIONS.NGO_PROFILE_MANAGE,

    PERMISSIONS.NGO_VERIFICATION_SUBMIT,

] as const;


export function createUserSeeds(
    context: SeedContext,
): AuthenticatedUser[] {

    function createUser(
        id: string,
        fullName: string,
        email: string,
        role: UserRole,
        extra: Partial<AuthenticatedUser> = {},
    ): AuthenticatedUser {

        return {

            ...seedEntity(
                context,
                id,
                -43200,
                -60,
            ),

            fullName,

            email,

            role,

            status: 'ACTIVE',

            emailVerified: true,

            phoneVerified: false,

            permissions: getRolePermissions(role),

            lastLoginAt: seedTime(context, -60),

            ...extra,

        };

    }

    return [

        createUser(
            'USR-001',
            'Demo Administrator',
            'admin@foodbridge.example',
            'ADMIN',
        ),

        createUser(
            'USR-002',
            'Community Kitchen Manager',
            'donor@foodbridge.example',
            'DONOR',
            {
                donorProfileId: 'DNR-001',
            },
        ),

        createUser(
            'USR-003',
            'Individual Food Donor',
            'individual@foodbridge.example',
            'DONOR',
            {
                donorProfileId: 'DNR-002',
            },
        ),

        createUser(
            'USR-004',
            'Hope Foundation Coordinator',
            'ngo@foodbridge.example',
            'NGO',
            {
                ngoId: 'NGO-001',
            },
        ),

        createUser(
            'USR-005',
            'Community Relief Coordinator',
            'ngo2@foodbridge.example',
            'NGO',
            {
                ngoId: 'NGO-002',
            },
        ),

        createUser(
            'USR-006',
            'New NGO Coordinator',
            'pending.ngo@foodbridge.example',
            'NGO',
            {
                ngoId: 'NGO-003',

                permissions: [
                    ...UNVERIFIED_NGO_PERMISSIONS,
                ],
            },
        ),

        createUser(
            'USR-007',
            'Demo Collector One',
            'collector@foodbridge.example',
            'COLLECTOR',
            {
                ngoId: 'NGO-001',

                collectorProfileId: 'COL-001',
            },
        ),

        createUser(
            'USR-008',
            'Demo Collector Two',
            'collector2@foodbridge.example',
            'COLLECTOR',
            {
                ngoId: 'NGO-001',

                collectorProfileId: 'COL-002',
            },
        ),

    ];

}


export function createCredentialSeeds(
    users: readonly AuthenticatedUser[],
): MockCredential[] {

    return users.map(user => ({

        userId: user.id,

        email: user.email,

        password: MOCK_DEMO_PASSWORD,

    }));

}