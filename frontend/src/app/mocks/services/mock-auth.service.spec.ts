/**
 * FoodBridge Mock Authentication Smoke Tests
 *
 * Task: FE-005.10
 */

import {
    TestBed,
} from '@angular/core/testing';

import {
    describe,
    it,
    expect,
    beforeEach,
} from 'vitest';

import {
    AppConfigService,
} from '../../core/config/app-config.service';

import {
    API_ERROR_CODES,
    PERMISSIONS,
} from '../../core/models';

import {
    MOCK_DEMO_PASSWORD,
} from '../data/users.seed';

import {
    MockAuthService,
} from './mock-auth.service';


describe('Mock Authentication Infrastructure', () => {

    let auth: MockAuthService;


    beforeEach(() => {

        TestBed.configureTestingModule({

            providers: [

                {
                    provide: AppConfigService,

                    useValue: {

                        isProduction: false,

                        useMockApi: true,

                    },
                },

            ],

        });

        auth = TestBed.inject(
            MockAuthService,
        );

        auth.resetDevelopmentState();

    });


    it('should authenticate a seeded donor account', () => {

        const result = auth.login({

            email:
                'donor@foodbridge.example',

            password:
                MOCK_DEMO_PASSWORD,

            role: 'DONOR',

        });

        expect(
            result.user.id,
        ).toBe('USR-002');

        expect(
            result.user.role,
        ).toBe('DONOR');

        expect(
            result.tokens.accessToken,
        ).toBeTruthy();

        expect(
            result.tokens.refreshToken,
        ).toBeTruthy();

        expect(

            auth.getCurrentUser(
                result.tokens.accessToken,
            ).id,

        ).toBe('USR-002');

    });


    it('should reject invalid credentials', () => {

        expect(() =>

            auth.login({

                email:
                    'donor@foodbridge.example',

                password:
                    'incorrect-password',

            }),

        ).toThrowError(

            expect.objectContaining({

                code:
                    API_ERROR_CODES.INVALID_CREDENTIALS,

                status: 401,

            }),

        );

    });


    it('should restrict an unverified NGO', () => {

        const result = auth.login({

            email:
                'pending.ngo@foodbridge.example',

            password:
                MOCK_DEMO_PASSWORD,

        });

        expect(
            result.user.role,
        ).toBe('NGO');

        expect(
            result.user.permissions,
        ).toContain(
            PERMISSIONS.NGO_VERIFICATION_SUBMIT,
        );

        expect(
            result.user.permissions,
        ).not.toContain(
            PERMISSIONS.FOOD_REQUEST_CREATE,
        );

        expect(() =>

            auth.requirePermission(

                result.tokens.accessToken,

                PERMISSIONS.FOOD_REQUEST_CREATE,

            ),

        ).toThrowError(

            expect.objectContaining({

                code:
                    API_ERROR_CODES.ACCESS_DENIED,

                status: 403,

            }),

        );

    });


    it('should rotate access and refresh tokens', () => {

        const initial = auth.login({

            email:
                'donor@foodbridge.example',

            password:
                MOCK_DEMO_PASSWORD,

        });

        const refreshed = auth.refresh({

            refreshToken:
                initial.tokens.refreshToken,

        });

        expect(
            refreshed.tokens.accessToken,
        ).not.toBe(
            initial.tokens.accessToken,
        );

        expect(
            refreshed.tokens.refreshToken,
        ).not.toBe(
            initial.tokens.refreshToken,
        );

        expect(
            refreshed.session.id,
        ).toBe(
            initial.session.id,
        );

        expect(() =>

            auth.getCurrentUser(
                initial.tokens.accessToken,
            ),

        ).toThrow();

        expect(() =>

            auth.refresh({

                refreshToken:
                    initial.tokens.refreshToken,

            }),

        ).toThrow();

        expect(

            auth.getCurrentUser(
                refreshed.tokens.accessToken,
            ).id,

        ).toBe('USR-002');

    });


    it('should invalidate the session on logout', () => {

        const result = auth.login({

            email:
                'collector@foodbridge.example',

            password:
                MOCK_DEMO_PASSWORD,

        });

        auth.logout(

            result.tokens.accessToken,

            result.tokens.refreshToken,

        );

        expect(() =>

            auth.getCurrentUser(
                result.tokens.accessToken,
            ),

        ).toThrow();

        expect(() =>

            auth.refresh({

                refreshToken:
                    result.tokens.refreshToken,

            }),

        ).toThrow();

    });

});