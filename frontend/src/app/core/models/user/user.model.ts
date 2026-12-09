/**
 * FoodBridge User Models
 *
 * Task: FE-005.04
 *
 * Defines shared user accounts,
 * profiles and account management contracts.
 */

import type {

    BaseEntity,

    EntityId,

    IsoDateTimeString,

    AccountStatus,

    Address,

    Attachment,

    ContactPreferences,

} from '../common';


import type {
    UserRole,
} from './role.model';


import type {
    Permission,
} from './permission.model';


/**
 * Common authenticated user account.
 */
export interface User
    extends BaseEntity {

    readonly fullName: string;

    readonly email: string;

    readonly phoneNumber?: string;

    readonly role: UserRole;

    readonly status: AccountStatus;

    readonly emailVerified: boolean;

    readonly phoneVerified: boolean;

    readonly avatar?: Attachment;

    readonly lastLoginAt?: IsoDateTimeString;

}


/**
 * Authenticated user with effective permissions.
 */
export interface AuthenticatedUser
    extends User {

    readonly permissions:
    readonly Permission[];

    readonly donorProfileId?: EntityId;

    readonly ngoId?: EntityId;

    readonly collectorProfileId?: EntityId;

}


/**
 * Minimal user reference.
 *
 * Used in related resource records.
 */
export interface UserSummary {

    readonly id: EntityId;

    readonly fullName: string;

    readonly role: UserRole;

}


/**
 * Extended user profile.
 */
export interface UserProfile
    extends User {

    readonly address?: Address;

    readonly bio?: string;

    readonly preferences?: UserPreferences;

}


/**
 * Supported user preferences.
 */
export interface UserPreferences {

    readonly language: string;

    readonly timeZone: string;

    readonly contactPreferences:
    ContactPreferences;

}


/**
 * Editable user profile fields.
 *
 * Security-sensitive account fields must not
 * be included in this request.
 */
export interface UpdateUserProfileRequest {

    readonly fullName?: string;

    readonly phoneNumber?: string;

    readonly address?: Address;

    readonly bio?: string;

}


/**
 * User preference update request.
 */
export interface UpdateUserPreferencesRequest {

    readonly language?: string;

    readonly timeZone?: string;

    readonly contactPreferences?:
    ContactPreferences;

}


/**
 * Admin user search parameters.
 */
export interface UserFilterParams {

    readonly search?: string;

    readonly role?: UserRole;

    readonly status?: AccountStatus;

    readonly emailVerified?: boolean;

}


/**
 * Admin account status update request.
 */
export interface UpdateUserStatusRequest {

    readonly status: AccountStatus;

    readonly reason: string;

}