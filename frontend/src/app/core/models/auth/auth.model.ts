/**
 * FoodBridge Authentication Models
 *
 * Task: FE-005.04
 *
 * Defines login, token refresh,
 * email verification and password operations.
 */

import type {

    IsoDateTimeString,

    EntityId,

} from '../common';


import type {
    AuthenticatedUser,
} from '../user/user.model';


/**
 * Login request.
 *
 * Passwords must not be persisted,
 * logged or included in analytics.
 */
export interface LoginRequest {

    readonly email: string;

    readonly password: string;

    readonly rememberMe?: boolean;

}


/**
 * Access token returned by authentication
 * and token refresh operations.
 */
export interface AccessTokenResponse {

    readonly accessToken: string;

    readonly tokenType: 'Bearer';

    readonly expiresIn: number;

    readonly expiresAt: IsoDateTimeString;

}


/**
 * Successful authentication result.
 *
 * Refresh tokens are intended to be managed
 * using secure HTTP-only cookies.
 */
export interface AuthResponse
    extends AccessTokenResponse {

    readonly user: AuthenticatedUser;

    readonly sessionId: EntityId;

}


/**
 * Token refresh response.
 */
export interface RefreshTokenResponse
    extends AccessTokenResponse {

}


/**
 * Email verification request.
 */
export interface VerifyEmailRequest {

    readonly token: string;

}


/**
 * Resend verification request.
 */
export interface ResendVerificationRequest {

    readonly email: string;

}


/**
 * Password recovery request.
 */
export interface ForgotPasswordRequest {

    readonly email: string;

}


/**
 * Password reset request.
 */
export interface ResetPasswordRequest {

    readonly token: string;

    readonly newPassword: string;

}


/**
 * Authenticated password change request.
 */
export interface ChangePasswordRequest {

    readonly currentPassword: string;

    readonly newPassword: string;

}


/**
 * Authentication operation result.
 */
export interface AuthOperationResult {

    readonly completed: boolean;

}


/**
 * Email verification result.
 */
export interface EmailVerificationResult {

    readonly emailVerified: boolean;

}


/**
 * Authentication configuration defaults.
 *
 * These are proposed frontend conventions.
 * Server-side policies remain authoritative.
 */
export const AUTH_DEFAULTS = {

    MIN_PASSWORD_LENGTH: 12,

    MAX_PASSWORD_LENGTH: 128,

    ACCESS_TOKEN_EXPIRY_SECONDS: 15 * 60,

    REFRESH_BEFORE_EXPIRY_SECONDS: 60,

} as const;