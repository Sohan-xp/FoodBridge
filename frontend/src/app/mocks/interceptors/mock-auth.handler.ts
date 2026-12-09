/**
 * FoodBridge Mock Authentication API Handler
 *
 * Task: FE-005.11
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import type {
    AuthResponse,
    RefreshTokenResponse,
    UserRole,
} from '../../core/models';

import {
    API_ERROR_CODES,
    isValidUserRole,
} from '../../core/models';

import {
    API_ENDPOINTS,
} from '../../core/constants';

import {
    MockAuthService,
    MockDatabaseError,
} from '../services';

import type {
    MockAuthenticationResult,
} from '../services';

import type {
    MockApiRequestContext,
    MockApiHandlerResult,
} from './mock-api.types';

import {
    mockApiResult,
} from './mock-api.types';

import {
    readMockBody,
    readRequiredString,
    readOptionalString,
    methodNotAllowed,
    validationError,
} from './mock-request.utils';


@Injectable({
    providedIn: 'root',
})
export class MockAuthHandler {

    private readonly auth =
        inject(MockAuthService);


    /**
     * Simulates the refresh cookie of
     * the current browser application.
     *
     * This is mock-only in-memory state,
     * not a real HttpOnly cookie.
     */
    private browserRefreshToken:
        string | undefined;


    handle(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        const endpoints =
            API_ENDPOINTS.AUTH;

        switch (context.path) {

            case endpoints.LOGIN:

                if (context.method !== 'POST') {

                    return methodNotAllowed(['POST']);

                }

                return this.login(context);


            case endpoints.REFRESH:

                if (context.method !== 'POST') {

                    return methodNotAllowed(['POST']);

                }

                return this.refresh();


            case endpoints.LOGOUT:

                if (context.method !== 'POST') {

                    return methodNotAllowed(['POST']);

                }

                return this.logout(context);


            case endpoints.ME:

                if (context.method !== 'GET') {

                    return methodNotAllowed(['GET']);

                }

                return mockApiResult(

                    this.auth
                        .authenticateAuthorizationHeader(

                            context.request.headers.get(
                                'Authorization',
                            ),

                        ).user,

                    'Current user retrieved successfully.',

                );


            default:

                return undefined;

        }

    }


    private login(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        const body =
            readMockBody(context);

        const email =
            readRequiredString(
                body,
                'email',
                254,
            );

        const password =
            readRequiredString(

                body,

                'password',

                128,

                false,

            );

        const roleValue =
            readOptionalString(
                body,
                'role',
                20,
            );

        let role: UserRole | undefined;

        if (roleValue !== undefined) {

            if (!isValidUserRole(roleValue)) {

                return validationError(
                    'Invalid account role.',
                );

            }

            role = roleValue;

        }


        const result = this.auth.login({

            email,

            password,

            ...(role !== undefined
                ? { role }
                : {}),

        });


        // Invalidate any previous session
        // belonging to this mock browser.

        if (this.browserRefreshToken) {

            this.auth.logout(

                undefined,

                this.browserRefreshToken,

            );

        }


        this.browserRefreshToken =
            result.tokens.refreshToken;


        const response: AuthResponse = {

            ...this.toAccessTokenResponse(result),

            user: result.user,

            sessionId: result.session.id,

        };

        return mockApiResult(

            response,

            'Login successful.',

        );

    }


    private refresh():
        MockApiHandlerResult {

        const refreshToken =
            this.browserRefreshToken;

        if (!refreshToken) {

            throw new MockDatabaseError(

                API_ERROR_CODES.UNAUTHENTICATED,

                'No active refresh session exists.',

                401,

            );

        }

        try {

            const result =
                this.auth.refresh({

                    refreshToken,

                });

            this.browserRefreshToken =
                result.tokens.refreshToken;

            const response: RefreshTokenResponse =
                this.toAccessTokenResponse(result);

            return mockApiResult(

                response,

                'Access token refreshed successfully.',

            );

        } catch (error) {

            this.browserRefreshToken =
                undefined;

            throw error;

        }

    }


    private logout(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        const header =
            context.request.headers.get(
                'Authorization',
            );

        const accessToken =
            header

                ? /^Bearer\s+(\S+)$/i
                    .exec(header.trim())?.[1]

                : undefined;


        this.auth.logout(

            accessToken,

            this.browserRefreshToken,

        );


        this.browserRefreshToken =
            undefined;


        return mockApiResult(

            { completed: true },

            'Logout successful.',

        );

    }


    private toAccessTokenResponse(
        result: MockAuthenticationResult,
    ): RefreshTokenResponse {

        return {

            accessToken:
                result.tokens.accessToken,

            tokenType:
                result.tokens.tokenType,

            expiresIn:
                result.tokens.expiresIn,

            expiresAt:
                result.tokens.accessExpiresAt,

        };

    }

}