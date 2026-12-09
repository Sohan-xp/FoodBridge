/**
 * FoodBridge Mock Authentication Service
 *
 * Task: FE-005.10
 *
 * Development-only authentication,
 * session management and authorization.
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import type {
    EntityId,
    AuthenticatedUser,
    NgoOrganization,
    UserRole,
    Permission,
} from '../../core/models';

import {
    API_ERROR_CODES,
} from '../../core/models';

import {
    AppConfigService,
} from '../../core/config/app-config.service';

import type {
    MockAuthSession,
    MockLoginRequest,
    MockRefreshRequest,
    MockLogoutResult,
    MockAuthenticationResult,
    MockAuthorizationContext,
    MockSessionInfo,
    MockRegistrationEligibility,
    MockInvitationEligibility,
} from './mock-auth.types';

import {
    MockDatabaseService,
} from './mock-database.service';

import {
    MockDatabaseError,
} from './mock-database-error';

import {
    MockSessionStore,
} from './mock-session.store';

import {
    withMockEffectivePermissions,
    assertMockPermission,
    assertMockRole,
} from './mock-permission.utils';


@Injectable({
    providedIn: 'root',
})
export class MockAuthService {

    private readonly config =
        inject(AppConfigService);

    private readonly database =
        inject(MockDatabaseService);

    private readonly sessions =
        inject(MockSessionStore);


    // ==========================================
    // LOGIN
    // ==========================================

    login(
        payload: MockLoginRequest,
    ): MockAuthenticationResult {

        this.assertMockEnabled();


        const email =
            this.normalizeEmail(payload.email);

        if (

            !email ||

            typeof payload.password !== 'string' ||

            !payload.password

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.VALIDATION_ERROR,

                'Email and password are required.',

                400,

            );

        }


        const credential =
            this.database.findMockCredential(email);


        if (

            !credential ||

            credential.password !== payload.password

        ) {

            throw this.invalidCredentials();

        }


        const user = this.database.findById(

            'users',

            credential.userId,

        );


        if (

            !user ||

            this.normalizeEmail(user.email) !== email

        ) {

            throw this.invalidCredentials();

        }


        // Validate account and organization.

        const effectiveUser =
            this.resolveEligibleUser(user.id);


        // Optional role selection validation.

        if (

            payload.role !== undefined &&

            effectiveUser.role !== payload.role

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ROLE_NOT_ALLOWED,

                'The selected portal does not match your account role.',

                403,

            );

        }


        const now = Date.now();

        const timestamp =
            new Date(now).toISOString();


        // Update login metadata.
        //
        // Authentication does not modify
        // the user's role or stored permissions.

        this.database.transaction(db => {

            const index = db.users.findIndex(
                item => item.id === user.id,
            );

            const current = db.users[index];

            if (!current) {

                throw this.invalidCredentials();

            }


            db.users[index] = {

                ...current,

                lastLoginAt: timestamp,

                updatedAt: timestamp,

                // version: current.version + 1,

            };

        });


        const session =
            this.sessions.create(
                user.id,
                now,
            );


        const authenticatedUser =
            this.resolveEligibleUser(user.id);


        return this.createAuthResult(

            authenticatedUser,

            session,

            now,

        );

    }


    // ==========================================
    // REFRESH TOKEN
    // ==========================================

    refresh(
        payload: MockRefreshRequest,
    ): MockAuthenticationResult {

        this.assertMockEnabled();

        const token =
            payload.refreshToken;


        if (

            typeof token !== 'string' ||

            !token.trim()

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.INVALID_TOKEN,

                'A refresh token is required.',

                401,

            );

        }


        const now = Date.now();

        const existing =
            this.sessions.requireRefreshSession(

                token,

                now,

            );


        // Recheck the account before rotating tokens.

        const user =
            this.resolveSessionUser(existing);


        const updated =
            this.sessions.rotate(

                token,

                now,

            );


        return this.createAuthResult(

            user,

            updated,

            now,

        );

    }


    // ==========================================
    // AUTHENTICATED USER
    // ==========================================

    getCurrentUser(
        accessToken: string,
    ): AuthenticatedUser {

        return this.authenticate(
            accessToken,
        ).user;

    }


    /**
     * Resolves the authenticated actor.
     *
     * Future API handlers must use this context
     * instead of trusting client-supplied user IDs.
     */
    authenticate(
        accessToken: string,
    ): MockAuthorizationContext {

        this.assertMockEnabled();


        if (

            typeof accessToken !== 'string' ||

            !accessToken.trim()

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.UNAUTHENTICATED,

                'Authentication is required.',

                401,

            );

        }


        const session =
            this.sessions.requireAccessSession(
                accessToken,
            );


        const user =
            this.resolveSessionUser(session);


        return {

            user,

            sessionId: session.id,

            role: user.role,

            permissions: user.permissions,

        };

    }


    /**
     * Extracts a Bearer token from an HTTP
     * Authorization header.
     */
    authenticateAuthorizationHeader(
        authorizationHeader: string | null,
    ): MockAuthorizationContext {

        this.assertMockEnabled();

        if (!authorizationHeader) {

            throw new MockDatabaseError(

                API_ERROR_CODES.UNAUTHENTICATED,

                'Authorization header is required.',

                401,

            );

        }


        const match =
            /^Bearer\s+(\S+)$/i.exec(
                authorizationHeader.trim(),
            );


        const token = match?.[1];


        if (!token) {

            throw new MockDatabaseError(

                API_ERROR_CODES.INVALID_TOKEN,

                'Invalid Authorization header.',

                401,

            );

        }

        return this.authenticate(token);

    }


    // ==========================================
    // ROLE AND PERMISSION AUTHORIZATION
    // ==========================================

    requireRole(
        accessToken: string,
        allowedRoles: readonly UserRole[],
    ): MockAuthorizationContext {

        const context =
            this.authenticate(accessToken);


        assertMockRole(

            context.user,

            allowedRoles,

        );

        return context;

    }


    requirePermission(
        accessToken: string,
        permission: Permission,
    ): MockAuthorizationContext {

        const context =
            this.authenticate(accessToken);


        assertMockPermission(

            context.user,

            permission,

        );

        return context;

    }


    requirePermissions(
        accessToken: string,
        permissions: readonly Permission[],
    ): MockAuthorizationContext {

        const context =
            this.authenticate(accessToken);


        for (const permission of permissions) {

            assertMockPermission(

                context.user,

                permission,

            );

        }

        return context;

    }


    // ==========================================
    // LOGOUT
    // ==========================================

    /**
     * Invalidates the supplied session.
     *
     * A current refresh token can be used
     * when the access token has expired.
     *
     * Repeated logout operations are harmless.
     */
    logout(
        accessToken?: string,
        refreshToken?: string,
    ): MockLogoutResult {

        this.assertMockEnabled();


        const accessSession = accessToken

            ? this.sessions.findByAccessToken(
                accessToken,
            )

            : undefined;


        const refreshSession = refreshToken

            ? this.sessions.findByRefreshToken(
                refreshToken,
            )

            : undefined;


        if (

            accessSession &&

            refreshSession &&

            accessSession.id !== refreshSession.id

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.INVALID_TOKEN,

                'The supplied tokens belong to different sessions.',

                401,

            );

        }


        const session =
            accessSession ?? refreshSession;


        if (session) {

            this.sessions.revoke(
                session.id,
            );

        }


        return {

            completed: true,

        };

    }


    /**
     * Logs the authenticated user out
     * of all active sessions.
     */
    logoutAll(
        accessToken: string,
    ): MockLogoutResult {

        const context =
            this.authenticate(accessToken);


        this.sessions.revokeByUser(
            context.user.id,
        );


        return {

            completed: true,

        };

    }


    /**
     * Returns the current user's active sessions.
     *
     * No access or refresh tokens are exposed.
     */
    getActiveSessions(
        accessToken: string,
    ): MockSessionInfo[] {

        const context =
            this.authenticate(accessToken);


        return this.sessions.listByUser(
            context.user.id,
        );

    }


    /**
     * Internal invalidation operation.
     *
     * Future account suspension and password
     * change handlers can call this method.
     *
     * Never expose this directly as an
     * unrestricted API operation.
     */
    invalidateUserSessions(
        userId: EntityId,
    ): number {

        this.assertMockEnabled();

        return this.sessions.revokeByUser(
            userId,
        );

    }


    // ==========================================
    // REGISTRATION FOUNDATION
    // ==========================================

    /**
     * Internal registration validation.
     *
     * Does not create a user account.
     */
    checkRegistrationEligibility(
        email: string,
        role: UserRole,
    ): MockRegistrationEligibility {

        this.assertMockEnabled();


        if (

            role !== 'DONOR' &&

            role !== 'NGO'

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ROLE_NOT_ALLOWED,

                'Public registration is available only for donors and NGOs.',

                403,

            );

        }


        const normalizedEmail =
            this.normalizeEmail(email);


        if (!this.isValidEmail(
            normalizedEmail,
        )) {

            throw new MockDatabaseError(

                API_ERROR_CODES.VALIDATION_ERROR,

                'A valid email address is required.',

                400,

            );

        }


        const existingUser =
            this.database.findAll('users')
                .some(user =>

                    this.normalizeEmail(
                        user.email,
                    ) === normalizedEmail,

                );


        const existingCredential =
            this.database.findMockCredential(
                normalizedEmail,
            );


        return {

            eligible:
                !existingUser && !existingCredential,

            normalizedEmail,

        };

    }


    // ==========================================
    // COLLECTOR INVITATION FOUNDATION
    // ==========================================

    /**
     * Internal invitation eligibility check.
     *
     * Invitation ID alone is NOT sufficient
     * to authenticate or accept an invitation.
     */
    checkCollectorInvitationEligibility(
        invitationId: EntityId,
    ): MockInvitationEligibility {

        this.assertMockEnabled();


        const invitation =
            this.database.requireById(

                'collectorInvitations',

                invitationId,

            );


        if (invitation.status !== 'PENDING') {

            throw new MockDatabaseError(

                API_ERROR_CODES.CONFLICT,

                'This collector invitation is no longer pending.',

                409,

            );

        }


        const expiry =
            Date.parse(invitation.expiresAt);


        if (

            !Number.isFinite(expiry) ||

            expiry <= Date.now()

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.TOKEN_EXPIRED,

                'The collector invitation has expired.',

                410,

            );

        }


        const ngo =
            this.database.requireById(

                'ngos',

                invitation.ngoId,

            );


        if (

            ngo.status !== 'ACTIVE' ||

            ngo.verificationStatus !== 'APPROVED'

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.NGO_NOT_VERIFIED,

                'The inviting NGO is not eligible.',

                403,

            );

        }


        const email =
            this.normalizeEmail(
                invitation.email,
            );


        if (

            this.database.findAll('users')
                .some(user =>

                    this.normalizeEmail(
                        user.email,
                    ) === email,

                ) ||

            this.database.findMockCredential(email)

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.CONFLICT,

                'An account already exists for this invitation.',

                409,

            );

        }


        return {

            invitationId:
                invitation.id,

            ngoId:
                invitation.ngoId,

            email,

            expiresAt:
                invitation.expiresAt,

        };

    }


    // ==========================================
    // DEVELOPMENT RESET
    // ==========================================

    /**
     * Clears existing sessions and restores
     * the original development database.
     */
    resetDevelopmentState(): void {

        this.assertMockEnabled();

        this.database.reset();

        this.sessions.clear();

    }


    // ==========================================
    // ACCOUNT ELIGIBILITY
    // ==========================================

    private resolveEligibleUser(
        userId: EntityId,
    ): AuthenticatedUser {

        const user =
            this.database.findById(

                'users',

                userId,

            );


        if (!user) {

            throw new MockDatabaseError(

                API_ERROR_CODES.UNAUTHENTICATED,

                'The authenticated account no longer exists.',

                401,

            );

        }


        if (user.status !== 'ACTIVE') {

            throw new MockDatabaseError(

                API_ERROR_CODES.ACCOUNT_DISABLED,

                'This account is not active.',

                403,

            );

        }


        if (!user.emailVerified) {

            throw new MockDatabaseError(

                API_ERROR_CODES.EMAIL_NOT_VERIFIED,

                'Please verify your email address before signing in.',

                403,

            );

        }


        let ngo: NgoOrganization | undefined;


        switch (user.role) {

            case 'ADMIN':

                break;


            case 'DONOR': {

                if (!user.donorProfileId) {

                    throw this.invalidProfile();

                }


                const donor =
                    this.database.findById(

                        'donors',

                        user.donorProfileId,

                    );


                if (

                    !donor ||

                    donor.userId !== user.id

                ) {

                    throw this.invalidProfile();

                }

                break;

            }


            case 'NGO': {

                ngo = this.requireActiveNgo(
                    user.ngoId,
                );


                if (ngo.ownerUserId !== user.id) {

                    throw this.invalidProfile();

                }


                // Unverified NGOs may sign in.
                //
                // Operational permissions will
                // be restricted by the resolver.

                break;

            }


            case 'COLLECTOR': {

                ngo = this.requireActiveNgo(
                    user.ngoId,
                );


                if (ngo.verificationStatus !== 'APPROVED') {

                    throw new MockDatabaseError(

                        API_ERROR_CODES.NGO_NOT_VERIFIED,

                        'Your NGO is not currently verified.',

                        403,

                    );

                }


                if (!user.collectorProfileId) {

                    throw this.invalidProfile();

                }


                const collector =
                    this.database.findById(

                        'collectors',

                        user.collectorProfileId,

                    );


                if (

                    !collector ||

                    collector.userId !== user.id ||

                    collector.ngoId !== ngo.id

                ) {

                    throw this.invalidProfile();

                }


                if (collector.status !== 'ACTIVE') {

                    throw new MockDatabaseError(

                        API_ERROR_CODES.ACCOUNT_DISABLED,

                        'Your collector profile is not active.',

                        403,

                    );

                }

                break;

            }


            default:

                throw new MockDatabaseError(

                    API_ERROR_CODES.ROLE_NOT_ALLOWED,

                    'The account role is unsupported.',

                    403,

                );

        }


        return withMockEffectivePermissions(

            user,

            ngo,

        );

    }


    private requireActiveNgo(
        ngoId: EntityId | undefined,
    ): NgoOrganization {

        if (!ngoId) {

            throw this.invalidProfile();

        }


        const ngo =
            this.database.findById(

                'ngos',

                ngoId,

            );


        if (!ngo) {

            throw this.invalidProfile();

        }


        if (ngo.status !== 'ACTIVE') {

            throw new MockDatabaseError(

                API_ERROR_CODES.ACCOUNT_DISABLED,

                'The associated NGO is not active.',

                403,

            );

        }

        return ngo;

    }


    /**
     * Revalidates account eligibility every
     * time a session is used.
     */
    private resolveSessionUser(
        session: MockAuthSession,
    ): AuthenticatedUser {

        try {

            return this.resolveEligibleUser(
                session.userId,
            );

        } catch (error) {

            // Revoke sessions for accounts
            // that are no longer eligible.

            if (

                error instanceof MockDatabaseError &&

                (
                    error.status === 401 ||
                    error.status === 403
                )

            ) {

                this.sessions.revokeByUser(
                    session.userId,
                );

            }

            throw error;

        }

    }


    // ==========================================
    // RESPONSE HELPERS
    // ==========================================

    private createAuthResult(
        user: AuthenticatedUser,
        session: MockAuthSession,
        now: number,
    ): MockAuthenticationResult {

        return {

            user,

            tokens:
                this.sessions.toTokenPair(
                    session,
                    now,
                ),

            session:
                this.sessions.toSessionInfo(
                    session,
                ),

        };

    }


    private normalizeEmail(
        value: string,
    ): string {

        return typeof value === 'string'

            ? value.trim().toLowerCase()

            : '';

    }


    private isValidEmail(
        value: string,
    ): boolean {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            .test(value);

    }


    private invalidCredentials():
        MockDatabaseError {

        return new MockDatabaseError(

            API_ERROR_CODES.INVALID_CREDENTIALS,

            'Invalid email or password.',

            401,

        );

    }


    private invalidProfile():
        MockDatabaseError {

        return new MockDatabaseError(

            API_ERROR_CODES.ACCESS_DENIED,

            'The associated account profile is invalid or unavailable.',

            403,

        );

    }


    private assertMockEnabled(): void {

        if (

            this.config.isProduction ||

            !this.config.useMockApi

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ACCESS_DENIED,

                'Mock authentication is disabled in this environment.',

                403,

            );

        }

    }

}