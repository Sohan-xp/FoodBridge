/**
 * FoodBridge API Error Handling Smoke Tests
 *
 * Task: FE-005.13
 */

import {
    TestBed,
} from '@angular/core/testing';

import {
    HttpClient,
    HttpErrorResponse,
    provideHttpClient,
    withInterceptors,
} from '@angular/common/http';

import {
    provideHttpClientTesting,
    HttpTestingController,
} from '@angular/common/http/testing';

import {
    FormControl,
    FormGroup,
    Validators,
} from '@angular/forms';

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

import {
    AppConfigService,
} from '../../config/app-config.service';

import {
    API_ERROR_CODES,
} from '../../models/api';

import {
    AppError,
} from '../../models/error';

import {
    apiErrorInterceptor,
} from '../../interceptors/api-error.interceptor';

import {
    authorizationInterceptor,
} from '../../interceptors/authorization.interceptor';

import {
    ApiService,
} from '../api/api.service';

import {
    ErrorHandlerService,
} from './error-handler.service';

import {
    applyServerFieldErrors,
    clearServerFieldError,
    getControlServerErrors,
} from './field-error.utils';


describe('FoodBridge API Error Handling', () => {

    let api: ApiService;

    let http: HttpClient;

    let controller: HttpTestingController;

    let errorHandler: ErrorHandlerService;


    beforeEach(() => {

        TestBed.configureTestingModule({

            providers: [

                {

                    provide: AppConfigService,

                    useValue: {

                        apiBaseUrl: '/api/v1',

                        apiTimeout: 15000,

                        isProduction: false,

                        enableDebugLogs: false,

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

                        apiErrorInterceptor,

                        authorizationInterceptor,

                    ]),

                ),

                provideHttpClientTesting(),

            ],

        });


        api =
            TestBed.inject(ApiService);

        http =
            TestBed.inject(HttpClient);

        controller =
            TestBed.inject(HttpTestingController);

        errorHandler =
            TestBed.inject(ErrorHandlerService);

    });


    afterEach(() => {

        controller.verify();

    });


    function failure(
        code: string,
        status: number,
        fieldErrors: readonly {

            field: string;

            message: string;

            code: string;

        }[] = [],
    ) {

        return {

            success: false,

            message:
                'Internal test failure message.',

            data: null,

            error: {

                code,

                status,

                message:
                    'Internal test failure message.',

                fieldErrors,

            },

            requestId: 'HTTP-TEST-001',

            timestamp:
                new Date().toISOString(),

        };

    }


    // ==========================================
    // TEST 01 — VERSION CONFLICT
    // ==========================================

    it('should normalize resource version conflicts',
        async () => {

            const result = firstValueFrom(

                api.post(

                    '/requests/REQ-002/approve',

                    {

                        version: 1,

                        donationVersion: 4,

                        approvedQuantity: {

                            value: 40,

                            unit: 'PORTION',

                        },

                    },

                ),

            );


            const assertion = expect(result)
                .rejects.toMatchObject({

                    name: 'AppError',

                    code:
                        API_ERROR_CODES.VERSION_CONFLICT,

                    category: 'CONFLICT',

                    status: 409,

                    recovery: 'RELOAD_RESOURCE',

                    requestId: 'HTTP-TEST-001',

                    operationOutcomeUnknown: false,

                });


            const request =
                controller.expectOne(

                    '/api/v1/requests/REQ-002/approve',

                );


            request.flush(

                failure(

                    API_ERROR_CODES.VERSION_CONFLICT,

                    409,

                ),

                {

                    status: 409,

                    statusText: 'Conflict',

                },

            );


            await assertion;

        },
    );


    // ==========================================
    // TEST 02 — VALIDATION AND FORM ERRORS
    // ==========================================

    it('should map server validation errors to nested form controls',
        () => {

            const rawError =
                new HttpErrorResponse({

                    status: 400,

                    error: failure(

                        API_ERROR_CODES.VALIDATION_ERROR,

                        400,

                        [

                            {

                                field: 'email',

                                message:
                                    'Internal email validation detail.',

                                code: 'INVALID_EMAIL',

                            },

                            {

                                field:
                                    'organizationAddress.postalCode',

                                message:
                                    'Internal postal code validation detail.',

                                code: 'REQUIRED',

                            },

                            {

                                field: 'unknownField',

                                message:
                                    'Unknown field detail.',

                                code: 'REQUIRED',

                            },

                        ],

                    ),

                });


            const error =
                errorHandler.normalize(

                    rawError,

                    { method: 'POST' },

                );


            expect(error).toBeInstanceOf(AppError);

            expect(
                error.category,
            ).toBe('VALIDATION');


            const form = new FormGroup({

                email: new FormControl(

                    '',

                    Validators.required,

                ),

                organizationAddress:
                    new FormGroup({

                        postalCode:
                            new FormControl(''),

                    }),

            });


            const result =
                applyServerFieldErrors(

                    form,

                    error,

                );


            expect(
                result.appliedFields,
            ).toContain('email');


            expect(
                result.appliedFields,
            ).toContain(
                'organizationAddress.postalCode',
            );


            expect(
                result.unmatchedErrors,
            ).toHaveLength(1);


            expect(

                getControlServerErrors(
                    form.controls.email,
                ),

            ).toContain(
                'Enter a valid email address.',
            );


            expect(

                getControlServerErrors(

                    form.controls.organizationAddress
                        .controls.postalCode,

                ),

            ).toContain(
                'This field is required.',
            );


            // Existing Angular validation
            // errors must remain intact.

            expect(

                form.controls.email.hasError(
                    'required',
                ),

            ).toBe(true);


            clearServerFieldError(
                form.controls.email,
            );


            expect(

                getControlServerErrors(
                    form.controls.email,
                ),

            ).toHaveLength(0);


            expect(

                form.controls.email.hasError(
                    'required',
                ),

            ).toBe(true);

        },
    );


    // ==========================================
    // TEST 03 — NETWORK FAILURE ON MUTATION
    // ==========================================

    it('should mark interrupted mutations for reconciliation',
        async () => {

            const result = firstValueFrom(

                api.post(

                    '/requests',

                    {

                        donationId: 'DON-001',

                        requestedQuantity: {

                            value: 10,

                            unit: 'PORTION',

                        },

                    },

                ),

            );


            const assertion = expect(result)
                .rejects.toMatchObject({

                    name: 'AppError',

                    code:
                        API_ERROR_CODES.NETWORK_ERROR,

                    category: 'NETWORK',

                    status: 0,

                    recovery:
                        'RECONCILE_OPERATION',

                    operationOutcomeUnknown:
                        true,

                });


            const request =
                controller.expectOne(
                    '/api/v1/requests',
                );


            request.error(

                new ProgressEvent('error'),

            );


            await assertion;


            controller.expectNone(
                '/api/v1/requests',
            );

        },
    );


    // ==========================================
    // TEST 04 — REQUEST TIMEOUT
    // ==========================================

    it('should normalize a read request timeout',
        async () => {

            const result = firstValueFrom(

                api.get(

                    '/system/health',

                    {

                        timeoutMs: 25,

                        skipAuth: true,

                    },

                ),

            );


            const assertion = expect(result)
                .rejects.toMatchObject({

                    name: 'AppError',

                    code:
                        API_ERROR_CODES.REQUEST_TIMEOUT,

                    category: 'TIMEOUT',

                    recovery: 'RETRY_READ',

                    operationOutcomeUnknown:
                        false,

                });


            const request =
                controller.expectOne(
                    '/api/v1/system/health',
                );


            // Intentionally do not flush.
            // The centralized API timeout
            // must cancel the pending request.

            await assertion;


            expect(
                request.cancelled,
            ).toBe(true);

        },
    );


    // ==========================================
    // TEST 05 — INVALID RESPONSE AFTER MUTATION
    // ==========================================

    it('should reconcile mutations with malformed success responses',
        async () => {

            const result = firstValueFrom(

                api.post(

                    '/requests/REQ-002/approve',

                    {

                        version: 1,

                    },

                ),

            );


            const assertion = expect(result)
                .rejects.toMatchObject({

                    name: 'AppError',

                    code:
                        'RESPONSE_CONTRACT_ERROR',

                    category: 'CONTRACT',

                    recovery:
                        'RECONCILE_OPERATION',

                    operationOutcomeUnknown:
                        true,

                });


            const request =
                controller.expectOne(

                    '/api/v1/requests/REQ-002/approve',

                );


            request.flush({

                unexpected:
                    'Malformed response',

            });


            await assertion;

        },
    );


    // ==========================================
    // TEST 06 — AUTHENTICATION RECOVERY
    // ==========================================

    it('should classify an expired access token',
        async () => {

            const result = firstValueFrom(

                api.get('/auth/me'),

            );


            const assertion = expect(result)
                .rejects.toMatchObject({

                    name: 'AppError',

                    code:
                        API_ERROR_CODES.TOKEN_EXPIRED,

                    category:
                        'AUTHENTICATION',

                    status: 401,

                    recovery:
                        'REFRESH_SESSION',

                    operationOutcomeUnknown:
                        false,

                });


            const request =
                controller.expectOne(
                    '/api/v1/auth/me',
                );


            request.flush(

                failure(

                    API_ERROR_CODES.TOKEN_EXPIRED,

                    401,

                ),

                {

                    status: 401,

                    statusText: 'Unauthorized',

                },

            );


            await assertion;


            // Recovery remains advisory.
            // No automatic refresh is triggered.

            controller.expectNone(
                '/api/v1/auth/refresh',
            );

        },
    );


    // ==========================================
    // TEST 07 — EXTERNAL REQUEST ISOLATION
    // ==========================================

    it('should preserve external HTTP errors',
        async () => {

            const result = firstValueFrom(

                http.get(

                    'https://external.example/data',

                ),

            );


            const assertion = expect(result)
                .rejects.toBeInstanceOf(
                    HttpErrorResponse,
                );


            const request =
                controller.expectOne(

                    'https://external.example/data',

                );


            request.flush(

                'External service unavailable.',

                {

                    status: 503,

                    statusText:
                        'Service Unavailable',

                },

            );


            await assertion;

        },
    );

});