/**
 * FoodBridge Authentication API Service
 *
 * Task: FE-005.12
 *
 * Frontend-facing authentication transport.
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import {
    defer,
    finalize,
    tap,
    throwError,
} from 'rxjs';

import type {
    Observable,
} from 'rxjs';

import type {
    LoginRequest,
    AuthResponse,
    RefreshTokenResponse,
    AuthenticatedUser,
    AuthOperationResult,
} from '../../models';

import {
    API_ENDPOINTS,
} from '../../constants';

import {
    AccessTokenStore,
} from '../../auth/access-token.store';

import {
    ApiService,
} from './api.service';


@Injectable({
    providedIn: 'root',
})
export class AuthApiService {

    private readonly api =
        inject(ApiService);

    private readonly tokenStore =
        inject(AccessTokenStore);


    /**
     * Prevents overlapping login, refresh
     * and logout requests.
     *
     * Shared automatic refresh coordination
     * will be implemented later.
     */
    private authOperationActive = false;


    // ==========================================
    // LOGIN
    // ==========================================

    login(
        payload: LoginRequest,
    ): Observable<AuthResponse> {

        return this.runAuthOperation(() =>

            this.api.post<
                AuthResponse,
                LoginRequest
            >(

                API_ENDPOINTS.AUTH.LOGIN,

                payload,

                {

                    skipAuth: true,

                    withCredentials: true,

                },

            ).pipe(

                tap(response => {

                    this.tokenStore.setToken(
                        response,
                    );

                }),

            ),

        );

    }


    // ==========================================
    // REFRESH ACCESS TOKEN
    // ==========================================

    /**
     * Requests a replacement access token.
     *
     * Refresh credentials are managed by
     * the backend or mock authentication handler.
     */
    refresh(): Observable<RefreshTokenResponse> {

        return this.runAuthOperation(() =>

            this.api.post<
                RefreshTokenResponse,
                Record<string, never>
            >(

                API_ENDPOINTS.AUTH.REFRESH,

                {},

                {

                    skipAuth: true,

                    withCredentials: true,

                },

            ).pipe(

                tap(response => {

                    this.tokenStore.setToken(
                        response,
                    );

                }),

            ),

        );

    }


    // ==========================================
    // CURRENT AUTHENTICATED USER
    // ==========================================

    getCurrentUser():
        Observable<AuthenticatedUser> {

        return this.api.get<AuthenticatedUser>(

            API_ENDPOINTS.AUTH.ME,

        );

    }


    // ==========================================
    // LOGOUT
    // ==========================================

    /**
     * Requests server-side session invalidation.
     *
     * Local access credentials are cleared
     * when the operation terminates.
     */
    logout(): Observable<AuthOperationResult> {

        return this.runAuthOperation(() => {

            const previousToken =
                this.tokenStore.getSnapshot();


            return this.api.post<
                AuthOperationResult,
                Record<string, never>
            >(

                API_ENDPOINTS.AUTH.LOGOUT,

                {},

                {

                    withCredentials: true,

                },

            ).pipe(

                finalize(() => {

                    /**
                     * Do not clear a newer token
                     * installed by another operation.
                     */
                    if (

                        this.tokenStore.getSnapshot() ===
                        previousToken

                    ) {

                        this.tokenStore.clear();

                    }

                }),

            );

        });

    }


    // ==========================================
    // LOCAL SESSION UTILITIES
    // ==========================================

    hasStoredAccessToken(): boolean {

        return this.tokenStore.hasToken();

    }


    hasValidAccessToken(): boolean {

        return !this.tokenStore.isExpired();

    }


    getRemainingAccessTokenSeconds(): number {

        return this.tokenStore
            .getRemainingSeconds();

    }


    shouldRefreshAccessToken(
        thresholdSeconds: number = 60,
    ): boolean {

        return this.tokenStore.shouldRefresh(

            thresholdSeconds,

        );

    }


    // ==========================================
    // OPERATION COORDINATION
    // ==========================================

    /**
     * Runs one authentication mutation at a time.
     *
     * This prevents accidental duplicate login
     * or refresh requests from this service.
     */
    private runAuthOperation<T>(
        operation: () => Observable<T>,
    ): Observable<T> {

        return defer(() => {

            if (this.authOperationActive) {

                return throwError(() =>

                    new Error(
                        'Another authentication operation is already in progress.',
                    ),

                );

            }


            this.authOperationActive = true;


            return defer(operation).pipe(

                finalize(() => {

                    this.authOperationActive =
                        false;

                }),

            );

        });

    }

}