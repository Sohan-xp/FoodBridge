/**
 * FoodBridge Centralized API Smoke Tests
 *
 * Task: FE-005.12
 */

import {
    TestBed,
} from '@angular/core/testing';

import {
    HttpClient,
    provideHttpClient,
    withInterceptors,
} from '@angular/common/http';

import {
    provideHttpClientTesting,
    HttpTestingController,
} from '@angular/common/http/testing';

import {
    firstValueFrom,
} from 'rxjs';

import {
    describe,
    it,
    expect,
    beforeEach,
    afterEach,
} from 'vitest';

import type {
    ApiSuccessResponse,
    AuthResponse,
    AuthenticatedUser,
    RefreshTokenResponse,
} from '../../models';

import {
    API_ENDPOINTS,
} from '../../constants';

import {
    AppConfigService,
} from '../../config/app-config.service';

import {
    AccessTokenStore,
} from '../../auth/access-token.store';

import {
    authorizationInterceptor,
} from '../../interceptors/authorization.interceptor';

import {
    ApiService,
} from './api.service';

import {
    AuthApiService,
} from './auth-api.service';


describe('Centralized API Infrastructure', () => {

    let api: ApiService;

    let auth: AuthApiService;

    let tokens: AccessTokenStore;

    let http: HttpClient;

    let controller: HttpTestingController;


    beforeEach(() => {

        TestBed.configureTestingModule({

            providers: [

                {

                    provide: AppConfigService,

                    useValue: {

                        apiBaseUrl: '/api/v1',

                        apiTimeout: 15000,

                        getApiUrl: (
                            endpoint: string,
                        ) =>

                            '/api/v1/' +

                            endpoint.replace(
                                /^\/+/,
                                '',
                            ),

                    },

                },

                provideHttpClient(

                    withInterceptors([

                        authorizationInterceptor,

                    ]),

                ),

                provideHttpClientTesting(),

            ],

        });


        api = TestBed.inject(ApiService);

        auth = TestBed.inject(AuthApiService);

        tokens = TestBed.inject(
            AccessTokenStore,
        );

        http = TestBed.inject(HttpClient);

        controller = TestBed.inject(
            HttpTestingController,
        );


        tokens.clear();

    });


    afterEach(() => {

        controller.verify();

    });


    function success<T>(
        data: T,
    ): ApiSuccessResponse<T> {

        return {

            success: true,

            message: 'Test request successful.',

            data,

            timestamp:
                new Date().toISOString(),

        };

    }


    function storeTestToken(
        token: string = 'test-access-token',
    ): void {

        tokens.setToken({

            accessToken: token,

            tokenType: 'Bearer',

            expiresIn: 900,

            expiresAt:

                new Date(
                    Date.now() + 900_000,
                ).toISOString(),

        });

    }


    // ==========================================
    // TEST 01 — QUERY PARAMETERS
    // ==========================================

    it('should serialize query parameters and unwrap API data',
        async () => {

            const result = firstValueFrom(

                api.get<{ count: number }>(

                    API_ENDPOINTS.DONOR.DONATIONS,

                    {

                        params: {

                            page: 0,

                            size: 20,

                            availableOnly: false,

                            search: undefined,

                            category: null,

                        },

                    },

                ),

            );


            const request = controller.expectOne(

                item => item.url ===
                    '/api/v1/donor/donations',

            );


            expect(
                request.request.method,
            ).toBe('GET');


            expect(
                request.request.params.get('page'),
            ).toBe('0');


            expect(
                request.request.params.get('size'),
            ).toBe('20');


            expect(

                request.request.params.get(
                    'availableOnly',
                ),

            ).toBe('false');


            expect(
                request.request.params.has('search'),
            ).toBe(false);


            expect(
                request.request.params.has('category'),
            ).toBe(false);


            request.flush(

                success({

                    count: 3,

                }),

            );


            await expect(result).resolves.toEqual({

                count: 3,

            });

        },
    );


    // ==========================================
    // TEST 02 — AUTHORIZATION HEADER
    // ==========================================

    it('should attach the stored access token',
        async () => {

            storeTestToken();


            const result = firstValueFrom(

                api.get(
                    API_ENDPOINTS.AUTH.ME,
                ),

            );


            const request = controller.expectOne(
                '/api/v1/auth/me',
            );


            expect(

                request.request.headers.get(
                    'Authorization',
                ),

            ).toBe(
                'Bearer test-access-token',
            );


            request.flush(

                success({

                    id: 'USR-002',

                }),

            );


            await expect(result).resolves.toEqual({

                id: 'USR-002',

            });

        },
    );


    // ==========================================
    // TEST 03 — AUTHORIZATION BOUNDARIES
    // ==========================================

    it('should skip authentication for public and external requests',
        async () => {

            storeTestToken();


            const publicResult =
                firstValueFrom(

                    api.get(

                        API_ENDPOINTS.SYSTEM.HEALTH,

                        {

                            skipAuth: true,

                        },

                    ),

                );


            const publicRequest =
                controller.expectOne(
                    '/api/v1/system/health',
                );


            expect(

                publicRequest.request.headers.has(
                    'Authorization',
                ),

            ).toBe(false);


            publicRequest.flush(

                success({

                    status: 'UP',

                }),

            );


            await publicResult;


            const externalResult =
                firstValueFrom(

                    http.get(
                        'https://external.example/data',
                    ),

                );


            const externalRequest =
                controller.expectOne(
                    'https://external.example/data',
                );


            expect(

                externalRequest.request.headers.has(
                    'Authorization',
                ),

            ).toBe(false);


            externalRequest.flush({

                external: true,

            });


            await externalResult;

        },
    );


    // ==========================================
    // TEST 04 — INVALID RESPONSE ENVELOPE
    // ==========================================

    it('should reject an invalid API response envelope',
        async () => {

            const result = firstValueFrom(

                api.get(
                    API_ENDPOINTS.SYSTEM.HEALTH,
                ),

            );


            const assertion = expect(result)
                .rejects.toMatchObject({

                    name: 'AppError',

                    code: 'RESPONSE_CONTRACT_ERROR',

                    category: 'CONTRACT',

                    operationOutcomeUnknown: false,

                });


            const request = controller.expectOne(
                '/api/v1/system/health',
            );


            request.flush({

                status: 'UP',

            });


            await assertion;

        },
    );


    // ==========================================
    // TEST 05 — MULTIPART SUPPORT
    // ==========================================

    it('should preserve FormData without a manual content type',
        async () => {

            const formData = new FormData();

            formData.append(

                'file',

                new Blob(

                    ['demo document'],

                    {

                        type: 'text/plain',

                    },

                ),

                'demo.txt',

            );


            formData.append(

                'category',

                'NGO_VERIFICATION_DOCUMENT',

            );


            const result = firstValueFrom(

                api.upload<{ id: string }>(

                    API_ENDPOINTS.FILES.UPLOAD,

                    formData,

                    {

                        headers: {

                            'Content-Type':
                                'multipart/form-data',

                        },

                    },

                ),

            );


            const request = controller.expectOne(
                '/api/v1/files',
            );


            expect(
                request.request.method,
            ).toBe('POST');


            expect(
                request.request.body,
            ).toBe(formData);


            expect(

                request.request.headers.has(
                    'Content-Type',
                ),

            ).toBe(false);


            request.flush(

                success({

                    id: 'ATT-TEST-001',

                }),

            );


            await expect(result).resolves.toEqual({

                id: 'ATT-TEST-001',

            });

        },
    );


    // ==========================================
    // TEST 06 — AUTHENTICATION TRANSPORT
    // ==========================================

    it('should store, refresh and clear access tokens through HTTP',
        async () => {

            const user: AuthenticatedUser = {

                id: 'USR-TEST-001',

                fullName: 'Test Donor',

                email:
                    'donor@foodbridge.example',

                role: 'DONOR',

                status: 'ACTIVE',

                emailVerified: true,

                phoneVerified: false,

                permissions: [],

                donorProfileId:
                    'DNR-TEST-001',

                createdAt:
                    new Date().toISOString(),

                updatedAt:
                    new Date().toISOString(),

            };


            const loginResponse: AuthResponse = {

                accessToken:
                    'test-login-token',

                tokenType: 'Bearer',

                expiresIn: 900,

                expiresAt:

                    new Date(
                        Date.now() + 900_000,
                    ).toISOString(),

                user,

                sessionId:
                    'SES-TEST-001',

            };


            storeTestToken(
                'previous-token',
            );


            const loginResult =
                firstValueFrom(

                    auth.login({

                        email:
                            'donor@foodbridge.example',

                        password:
                            'FoodBridgeDemo@2026',

                    }),

                );


            const loginRequest =
                controller.expectOne(
                    '/api/v1/auth/login',
                );


            expect(

                loginRequest.request.headers.has(
                    'Authorization',
                ),

            ).toBe(false);


            expect(
                loginRequest.request.withCredentials,
            ).toBe(true);


            loginRequest.flush(
                success(loginResponse),
            );


            await loginResult;


            expect(
                tokens.getAccessToken(),
            ).toBe('test-login-token');


            const refreshResponse:
                RefreshTokenResponse = {

                accessToken:
                    'test-refreshed-token',

                tokenType: 'Bearer',

                expiresIn: 900,

                expiresAt:

                    new Date(
                        Date.now() + 900_000,
                    ).toISOString(),

            };


            const refreshResult =
                firstValueFrom(
                    auth.refresh(),
                );


            const refreshRequest =
                controller.expectOne(
                    '/api/v1/auth/refresh',
                );


            expect(

                refreshRequest.request.headers.has(
                    'Authorization',
                ),

            ).toBe(false);


            expect(
                refreshRequest.request.withCredentials,
            ).toBe(true);


            refreshRequest.flush(
                success(refreshResponse),
            );


            await refreshResult;


            expect(
                tokens.getAccessToken(),
            ).toBe('test-refreshed-token');


            const logoutResult =
                firstValueFrom(
                    auth.logout(),
                );


            const logoutRequest =
                controller.expectOne(
                    '/api/v1/auth/logout',
                );


            expect(

                logoutRequest.request.headers.get(
                    'Authorization',
                ),

            ).toBe(
                'Bearer test-refreshed-token',
            );


            logoutRequest.flush(

                success({

                    completed: true,

                }),

            );


            await logoutResult;


            expect(
                tokens.hasToken(),
            ).toBe(false);

        },
    );

});