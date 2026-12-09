/**
 * FoodBridge Authentication Session Models
 *
 * Task: FE-005.04
 *
 * Defines authentication state,
 * session metadata and session helpers.
 */

import type {

    EntityId,

    IsoDateTimeString,

} from '../common';


import type {
    AuthenticatedUser,
} from '../user/user.model';


/**
 * Authentication lifecycle states.
 */
export const AUTH_STATUSES = {

    INITIALIZING:
        'INITIALIZING',

    UNAUTHENTICATED:
        'UNAUTHENTICATED',

    AUTHENTICATING:
        'AUTHENTICATING',

    AUTHENTICATED:
        'AUTHENTICATED',

    REFRESHING:
        'REFRESHING',

    SESSION_EXPIRED:
        'SESSION_EXPIRED',

} as const;


export type AuthStatus =
    typeof AUTH_STATUSES[
    keyof typeof AUTH_STATUSES
    ];


/**
 * Session metadata.
 *
 * Kept separate from secret token values.
 */
export interface AuthSession {

    readonly sessionId: EntityId;

    readonly userId: EntityId;

    readonly authenticatedAt:
    IsoDateTimeString;

    readonly accessTokenExpiresAt:
    IsoDateTimeString;

}


/**
 * In-memory authenticated session.
 *
 * This must not be persisted to localStorage,
 * offline caches or application logs.
 */
export interface ActiveAuthSession {

    readonly user: AuthenticatedUser;

    readonly session: AuthSession;

    readonly accessToken: string;

}


/**
 * Discriminated authentication state.
 */
export type AuthState =

    | {

        readonly status: 'INITIALIZING';

    }

    | {

        readonly status: 'UNAUTHENTICATED';

        readonly errorMessage?: string;

    }

    | {

        readonly status: 'AUTHENTICATING';

    }

    | {

        readonly status: 'AUTHENTICATED';

        readonly activeSession:
        ActiveAuthSession;

    }

    | {

        readonly status: 'REFRESHING';

        readonly activeSession:
        ActiveAuthSession;

    }

    | {

        readonly status: 'SESSION_EXPIRED';

        readonly reason?: string;

    };


/**
 * Default application authentication state.
 */
export const INITIAL_AUTH_STATE: AuthState = {

    status: AUTH_STATUSES.INITIALIZING,

};


/**
 * Checks whether a state contains
 * an active authentication session.
 */
export function hasActiveSession(
    state: AuthState,
): state is Extract<
    AuthState,
    {
        status: 'AUTHENTICATED' | 'REFRESHING';
    }
> {

    return (

        state.status === AUTH_STATUSES.AUTHENTICATED ||

        state.status === AUTH_STATUSES.REFRESHING

    );

}


/**
 * Returns the currently authenticated user.
 */
export function getSessionUser(
    state: AuthState,
): AuthenticatedUser | null {

    return hasActiveSession(state)

        ? state.activeSession.user

        : null;

}


/**
 * Determines whether the session access
 * token has reached its expiration time.
 *
 * Invalid expiration values are treated
 * as expired.
 */
export function isSessionExpired(
    session: AuthSession,
    referenceTime: number = Date.now(),
): boolean {

    const expiresAt = Date.parse(
        session.accessTokenExpiresAt,
    );

    return (

        !Number.isFinite(expiresAt) ||

        expiresAt <= referenceTime

    );

}


/**
 * Returns remaining access token lifetime
 * in whole seconds.
 */
export function getSessionRemainingSeconds(
    session: AuthSession,
    referenceTime: number = Date.now(),
): number {

    const expiresAt = Date.parse(
        session.accessTokenExpiresAt,
    );

    if (!Number.isFinite(expiresAt)) {

        return 0;

    }

    return Math.max(

        0,

        Math.floor(
            (expiresAt - referenceTime) / 1000,
        ),

    );

}


/**
 * Determines whether access token refresh
 * should be considered.
 */
export function shouldRefreshSession(
    session: AuthSession,
    thresholdSeconds: number = 60,
    referenceTime: number = Date.now(),
): boolean {

    return (

        getSessionRemainingSeconds(
            session,
            referenceTime,
        ) <= thresholdSeconds

    );

}