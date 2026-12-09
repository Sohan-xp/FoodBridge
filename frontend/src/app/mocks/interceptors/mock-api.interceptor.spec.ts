/**
 * FoodBridge Mock API Interceptor Smoke Tests
 *
 * Task: FE-005.11
 */

import {
    TestBed,
} from '@angular/core/testing';

import {
    HttpClient,
    HttpHeaders,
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
    DonationSummary,
    PaginatedData,
    ApproveFoodRequestResult,
    Donation,
    FoodRequest,
} from '../../core/models';

import {
    AppConfigService,
} from '../../core/config/app-config.service';

import {
    MOCK_DEMO_PASSWORD,
} from '../data/users.seed';

import {
    MockAuthService,
} from '../services';

import {
    mockApiInterceptor,
} from './mock-api.interceptor';


describe('Mock API Interceptor', () => {

    let http: HttpClient;

    let controller: HttpTestingController;


    beforeEach(() => {

        TestBed.configureTestingModule({

            providers: [

                {

                    provide: AppConfigService,

                    useValue: {

                        isProduction: false,

                        useMockApi: true,

                        enableDebugLogs: false,

                        apiBaseUrl: '/api/v1',

                        appName: 'FoodBridge',

                        appVersion: '0.1.0',

                        environmentName: 'development',

                    },

                },

                provideHttpClient(

                    withInterceptors([

                        mockApiInterceptor,

                    ]),

                ),

                provideHttpClientTesting(),

            ],

        });


        http = TestBed.inject(
            HttpClient,
        );

        controller = TestBed.inject(
            HttpTestingController,
        );


        TestBed.inject(
            MockAuthService,
        ).resetDevelopmentState();

    });


    afterEach(() => {

        controller.verify();

    });


    async function login(
        email: string =
            'donor@foodbridge.example',
    ): Promise<AuthResponse> {

        const response = await firstValueFrom(

            http.post<
                ApiSuccessResponse<AuthResponse>
            >(

                '/api/v1/auth/login',

                {

                    email,

                    password:
                        MOCK_DEMO_PASSWORD,

                },

            ),

        );

        return response.data;

    }


    function bearer(
        token: string,
    ): HttpHeaders {

        return new HttpHeaders({

            Authorization:
                `Bearer ${token}`,

        });

    }


    // ==========================================
    // TEST 01 — PUBLIC HEALTH ENDPOINT
    // ==========================================

    it('should return a public system health response',
        async () => {

            const response = await firstValueFrom(

                http.get<
                    ApiSuccessResponse<{
                        status: string;
                    }>
                >(

                    '/api/v1/system/health',

                ),

            );

            expect(
                response.success,
            ).toBe(true);

            expect(
                response.data.status,
            ).toBe('UP');

            expect(
                response.requestId,
            ).toBeTruthy();

        },
    );


    // ==========================================
    // TEST 02 — HTTP AUTHENTICATION
    // ==========================================

    it('should authenticate a donor through HTTP',
        async () => {

            const result = await login();

            expect(
                result.user.id,
            ).toBe('USR-002');

            expect(
                result.user.role,
            ).toBe('DONOR');

            expect(
                result.accessToken,
            ).toBeTruthy();

            expect(result).not.toHaveProperty(
                'refreshToken',
            );


            const response = await firstValueFrom(

                http.get<
                    ApiSuccessResponse<AuthenticatedUser>
                >(

                    '/api/v1/auth/me',

                    {

                        headers:
                            bearer(result.accessToken),

                    },

                ),

            );

            expect(
                response.data.id,
            ).toBe('USR-002');

        },
    );


    // ==========================================
    // TEST 03 — PROTECTED ENDPOINT
    // ==========================================

    it('should reject unauthenticated protected requests',
        async () => {

            await expect(

                firstValueFrom(

                    http.get(
                        '/api/v1/donor/donations',
                    ),

                ),

            ).rejects.toMatchObject({

                status: 401,

                error: {

                    success: false,

                    error: {

                        code: 'UNAUTHENTICATED',

                    },

                },

            });

        },
    );


    // ==========================================
    // TEST 04 — RESOURCE OWNERSHIP
    // ==========================================

    it('should return only the current donor donations',
        async () => {

            const result = await login();

            const response = await firstValueFrom(

                http.get<
                    ApiSuccessResponse<
                        PaginatedData<DonationSummary>
                    >
                >(

                    '/api/v1/donor/donations',

                    {

                        headers:
                            bearer(result.accessToken),

                    },

                ),

            );


            expect(
                response.data.pagination.totalElements,
            ).toBe(3);


            const ids =
                response.data.items.map(
                    item => item.id,
                );

            expect(ids).toContain('DON-001');

            expect(ids).toContain('DON-003');

            expect(ids).toContain('DON-004');

            expect(ids).not.toContain('DON-002');

            expect(ids).not.toContain('DON-005');

        },
    );


    // ==========================================
    // TEST 05 — ATOMIC REQUEST APPROVAL
    // ==========================================

    it('should approve an NGO request through HTTP',
        async () => {

            const result = await login();

            const headers =
                bearer(result.accessToken);


            // Retrieve the latest request version.

            const requestResponse =
                await firstValueFrom(

                    http.get<
                        ApiSuccessResponse<FoodRequest>
                    >(

                        '/api/v1/requests/REQ-002',

                        { headers },

                    ),

                );


            // Retrieve the latest donation version.

            const donationResponse =
                await firstValueFrom(

                    http.get<
                        ApiSuccessResponse<Donation>
                    >(

                        '/api/v1/donations/DON-001',

                        { headers },

                    ),

                );


            const response = await firstValueFrom(

                http.post<
                    ApiSuccessResponse<
                        ApproveFoodRequestResult
                    >
                >(

                    '/api/v1/requests/REQ-002/approve',

                    {

                        version:
                            requestResponse.data.version,

                        donationVersion:
                            donationResponse.data.version,

                        approvedQuantity: {

                            value: 40,

                            unit: 'PORTION',

                        },

                    },

                    { headers },

                ),

            );


            expect(
                response.data.request.status,
            ).toBe('APPROVED');

            expect(
                response.data.donation.status,
            ).toBe('FULLY_ALLOCATED');

            expect(
                response.data.donation
                    .quantities.available.value,
            ).toBe(0);

            expect(
                response.data.donation
                    .quantities.reserved.value,
            ).toBe(100);

            expect(
                response.data.allocation
                    .quantities.reserved.value,
            ).toBe(40);

        },
    );


    // ==========================================
    // TEST 06 — NON-API REQUEST PASSTHROUGH
    // ==========================================

    it('should pass unrelated requests to the HTTP backend',
        async () => {

            const response = firstValueFrom(

                http.get('/assets/demo.json'),

            );

            const request =
                controller.expectOne(
                    '/assets/demo.json',
                );

            request.flush({

                passedThrough: true,

            });

            await expect(response).resolves.toEqual({

                passedThrough: true,

            });

        },
    );

});