/**
 * FoodBridge Mock Authentication Types
 *
 * Task: FE-005.10
 */

import type {
    EntityId,
    IsoDateTimeString,
    AuthenticatedUser,
    UserRole,
    Permission,
} from '../../core/models';


export interface MockLoginRequest {

    readonly email: string;

    readonly password: string;

    readonly role?: UserRole;

}


export interface MockRefreshRequest {

    readonly refreshToken: string;

}


export interface MockLogoutRequest {

    readonly refreshToken?: string;

}


/**
 * Internal session record.
 *
 * Token values must not be exposed
 * through general session metadata.
 */
export interface MockAuthSession {

    readonly id: EntityId;

    readonly userId: EntityId;

    readonly accessToken: string;

    readonly refreshToken: string;

    readonly createdAt: number;

    readonly updatedAt: number;

    readonly accessExpiresAt: number;

    readonly refreshExpiresAt: number;

}


export interface MockSessionInfo {

    readonly id: EntityId;

    readonly userId: EntityId;

    readonly createdAt: IsoDateTimeString;

    readonly updatedAt: IsoDateTimeString;

    readonly accessExpiresAt: IsoDateTimeString;

    readonly refreshExpiresAt: IsoDateTimeString;

}


export interface MockTokenPair {

    readonly tokenType: 'Bearer';

    readonly accessToken: string;

    readonly refreshToken: string;

    readonly expiresIn: number;

    readonly accessExpiresAt: IsoDateTimeString;

    readonly refreshExpiresAt: IsoDateTimeString;

}


/**
 * Internal login and refresh result.
 *
 * The interceptor will map this result
 * to the public API response contract.
 */
export interface MockAuthenticationResult {

    readonly user: AuthenticatedUser;

    readonly tokens: MockTokenPair;

    readonly session: MockSessionInfo;

}


export interface MockAuthorizationContext {

    readonly user: AuthenticatedUser;

    readonly sessionId: EntityId;

    readonly role: UserRole;

    readonly permissions: readonly Permission[];

}


export interface MockLogoutResult {

    readonly completed: true;

}


export interface MockRegistrationEligibility {

    readonly eligible: boolean;

    readonly normalizedEmail: string;

}


export interface MockInvitationEligibility {

    readonly invitationId: EntityId;

    readonly ngoId: EntityId;

    readonly email: string;

    readonly expiresAt: IsoDateTimeString;

}