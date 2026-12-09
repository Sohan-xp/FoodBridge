/**
 * FoodBridge Mock Session Store
 *
 * Task: FE-005.10
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import type {
    EntityId,
} from '../../core/models';

import {
    API_ERROR_CODES,
} from '../../core/models';

import {
    AppConfigService,
} from '../../core/config/app-config.service';

import {
    MOCK_AUTH_CONFIG,
} from './mock-auth.config';

import type {
    MockAuthSession,
    MockSessionInfo,
    MockTokenPair,
} from './mock-auth.types';

import {
    MockDatabaseError,
} from './mock-database-error';


@Injectable({
    providedIn: 'root',
})
export class MockSessionStore {

    private readonly config =
        inject(AppConfigService);

    private readonly sessions =
        new Map<EntityId, MockAuthSession>();


    /**
     * Creates an independent login session.
     */
    create(
        userId: EntityId,
        now: number = Date.now(),
    ): MockAuthSession {

        this.assertMockEnabled();

        this.removeExpired(now);

        const existing = [...this.sessions.values()]

            .filter(session =>
                session.userId === userId,
            )

            .sort(
                (first, second) =>
                    first.createdAt - second.createdAt,
            );


        while (
            existing.length >=
            MOCK_AUTH_CONFIG.MAX_SESSIONS_PER_USER
        ) {

            const oldest = existing.shift();

            if (oldest) {

                this.sessions.delete(
                    oldest.id,
                );

            }

        }


        const session: MockAuthSession = {

            id: this.createToken(
                MOCK_AUTH_CONFIG.SESSION_ID_PREFIX,
            ),

            userId,

            accessToken: this.createToken(
                MOCK_AUTH_CONFIG.ACCESS_TOKEN_PREFIX,
            ),

            refreshToken: this.createToken(
                MOCK_AUTH_CONFIG.REFRESH_TOKEN_PREFIX,
            ),

            createdAt: now,

            updatedAt: now,

            accessExpiresAt:
                now +
                MOCK_AUTH_CONFIG.ACCESS_TOKEN_TTL_MS,

            refreshExpiresAt:
                now +
                MOCK_AUTH_CONFIG.REFRESH_TOKEN_TTL_MS,

        };


        this.sessions.set(
            session.id,
            session,
        );

        return { ...session };

    }


    /**
     * Finds a session without returning
     * a mutable reference to stored state.
     */
    findByAccessToken(
        token: string,
    ): MockAuthSession | undefined {

        this.assertMockEnabled();

        const session = [...this.sessions.values()]
            .find(item =>
                item.accessToken === token,
            );

        return session
            ? { ...session }
            : undefined;

    }


    findByRefreshToken(
        token: string,
    ): MockAuthSession | undefined {

        this.assertMockEnabled();

        const session = [...this.sessions.values()]
            .find(item =>
                item.refreshToken === token,
            );

        return session
            ? { ...session }
            : undefined;

    }


    /**
     * Returns an active access session
     * or throws a standardized error.
     */
    requireAccessSession(
        token: string,
        now: number = Date.now(),
    ): MockAuthSession {

        this.assertMockEnabled();

        const session =
            this.findByAccessToken(token);

        if (!session) {

            throw new MockDatabaseError(

                API_ERROR_CODES.INVALID_TOKEN,

                'The access token is invalid.',

                401,

            );

        }


        if (session.refreshExpiresAt <= now) {

            this.sessions.delete(session.id);

            throw new MockDatabaseError(

                API_ERROR_CODES.TOKEN_EXPIRED,

                'The authentication session has expired.',

                401,

            );

        }


        if (session.accessExpiresAt <= now) {

            throw new MockDatabaseError(

                API_ERROR_CODES.TOKEN_EXPIRED,

                'The access token has expired.',

                401,

            );

        }

        return session;

    }


    /**
     * Validates a refresh token.
     */
    requireRefreshSession(
        token: string,
        now: number = Date.now(),
    ): MockAuthSession {

        this.assertMockEnabled();

        const session =
            this.findByRefreshToken(token);

        if (!session) {

            throw new MockDatabaseError(

                API_ERROR_CODES.INVALID_TOKEN,

                'The refresh token is invalid.',

                401,

            );

        }


        if (session.refreshExpiresAt <= now) {

            this.sessions.delete(
                session.id,
            );

            throw new MockDatabaseError(

                API_ERROR_CODES.TOKEN_EXPIRED,

                'The refresh session has expired.',

                401,

            );

        }

        return session;

    }


    /**
     * Replaces both token values.
     *
     * The original absolute refresh deadline
     * is preserved.
     */
    rotate(
        refreshToken: string,
        now: number = Date.now(),
    ): MockAuthSession {

        const current =
            this.requireRefreshSession(
                refreshToken,
                now,
            );


        const updated: MockAuthSession = {

            ...current,

            accessToken: this.createToken(
                MOCK_AUTH_CONFIG.ACCESS_TOKEN_PREFIX,
            ),

            refreshToken:
                MOCK_AUTH_CONFIG.REFRESH_TOKEN_ROTATION

                    ? this.createToken(
                        MOCK_AUTH_CONFIG.REFRESH_TOKEN_PREFIX,
                    )

                    : current.refreshToken,

            accessExpiresAt: Math.min(

                now +
                MOCK_AUTH_CONFIG.ACCESS_TOKEN_TTL_MS,

                current.refreshExpiresAt,

            ),

            updatedAt: now,

        };


        this.sessions.set(
            updated.id,
            updated,
        );

        return { ...updated };

    }


    /**
     * Invalidates a particular session.
     */
    revoke(
        sessionId: EntityId,
    ): boolean {

        this.assertMockEnabled();

        return this.sessions.delete(
            sessionId,
        );

    }


    /**
     * Invalidates every session belonging
     * to a particular user.
     */
    revokeByUser(
        userId: EntityId,
    ): number {

        this.assertMockEnabled();

        let revoked = 0;

        for (const session of this.sessions.values()) {

            if (session.userId === userId) {

                this.sessions.delete(
                    session.id,
                );

                revoked++;

            }

        }

        return revoked;

    }


    /**
     * Removes sessions whose absolute
     * refresh deadline has been reached.
     */
    removeExpired(
        now: number = Date.now(),
    ): number {

        this.assertMockEnabled();

        let removed = 0;

        for (const session of this.sessions.values()) {

            if (session.refreshExpiresAt <= now) {

                this.sessions.delete(
                    session.id,
                );

                removed++;

            }

        }

        return removed;

    }


    /**
     * Returns non-secret session information.
     */
    toSessionInfo(
        session: MockAuthSession,
    ): MockSessionInfo {

        return {

            id: session.id,

            userId: session.userId,

            createdAt:
                new Date(session.createdAt)
                    .toISOString(),

            updatedAt:
                new Date(session.updatedAt)
                    .toISOString(),

            accessExpiresAt:
                new Date(session.accessExpiresAt)
                    .toISOString(),

            refreshExpiresAt:
                new Date(session.refreshExpiresAt)
                    .toISOString(),

        };

    }


    toTokenPair(
        session: MockAuthSession,
        now: number = Date.now(),
    ): MockTokenPair {

        return {

            tokenType:
                MOCK_AUTH_CONFIG.TOKEN_TYPE,

            accessToken:
                session.accessToken,

            refreshToken:
                session.refreshToken,

            expiresIn: Math.max(

                0,

                Math.floor(

                    (
                        session.accessExpiresAt - now
                    ) / 1000,

                ),

            ),

            accessExpiresAt:
                new Date(session.accessExpiresAt)
                    .toISOString(),

            refreshExpiresAt:
                new Date(session.refreshExpiresAt)
                    .toISOString(),

        };

    }


    /**
     * Returns a user's active sessions
     * without revealing token values.
     */
    listByUser(
        userId: EntityId,
        now: number = Date.now(),
    ): MockSessionInfo[] {

        this.assertMockEnabled();

        this.removeExpired(now);

        return [...this.sessions.values()]

            .filter(session =>
                session.userId === userId,
            )

            .map(session =>
                this.toSessionInfo(session),
            );

    }


    /**
     * Development reset.
     */
    clear(): void {

        this.sessions.clear();

    }


    private createToken(
        prefix: string,
    ): string {

        return `${prefix}-${crypto.randomUUID()}`;

    }


    private assertMockEnabled(): void {

        if (

            this.config.isProduction ||

            !this.config.useMockApi

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ACCESS_DENIED,

                'Mock authentication is disabled.',

                403,

            );

        }

    }

}