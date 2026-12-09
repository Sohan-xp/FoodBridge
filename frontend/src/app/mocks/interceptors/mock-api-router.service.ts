/**
 * FoodBridge Mock API Router
 *
 * Task: FE-005.11
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import {
    API_ERROR_CODES,
} from '../../core/models';

import {
    API_ENDPOINTS,
} from '../../core/constants';

import {
    MockDatabaseError,
    MockAuthService,
} from '../services';

import type {
    MockApiRequestContext,
    MockApiResult,
} from './mock-api.types';

import {
    MockAuthHandler,
} from './mock-auth.handler';

import {
    MockPublicHandler,
} from './mock-public.handler';

import {
    MockDonationHandler,
} from './mock-donation.handler';

import {
    MockFoodRequestHandler,
} from './mock-food-request.handler';

import {
    MockAllocationHandler,
} from './mock-allocation.handler';

import {
    MockInventoryHandler,
} from './mock-inventory.handler';


@Injectable({
    providedIn: 'root',
})
export class MockApiRouterService {

    private readonly auth =
        inject(MockAuthService);

    private readonly authHandler =
        inject(MockAuthHandler);

    private readonly publicHandler =
        inject(MockPublicHandler);

    private readonly donationHandler =
        inject(MockDonationHandler);

    private readonly requestHandler =
        inject(MockFoodRequestHandler);

    private readonly allocationHandler =
        inject(MockAllocationHandler);

    private readonly inventoryHandler =
        inject(MockInventoryHandler);


    route(
        context: MockApiRequestContext,
    ): MockApiResult {

        const publicResult =
            this.publicHandler.handle(context);

        if (publicResult !== undefined) {

            return publicResult;

        }


        const authResult =
            this.authHandler.handle(context);

        if (authResult !== undefined) {

            return authResult;

        }


        // Known public endpoints that do not
        // currently have working handlers.

        const unsupportedPublicEndpoints:
            readonly string[] = [

                API_ENDPOINTS.AUTH.REGISTER_DONOR,

                API_ENDPOINTS.AUTH.REGISTER_NGO,

                API_ENDPOINTS.AUTH.VERIFY_EMAIL,

                API_ENDPOINTS.AUTH.RESEND_VERIFICATION,

                API_ENDPOINTS.AUTH.FORGOT_PASSWORD,

                API_ENDPOINTS.AUTH.RESET_PASSWORD,

                API_ENDPOINTS.AUTH.ACCEPT_INVITATION,

                API_ENDPOINTS.PUBLIC.CONTACT,

                API_ENDPOINTS.PUBLIC.FAQ,

            ];

        if (unsupportedPublicEndpoints.includes(
            context.path,
        )) {

            return this.notImplemented(context);

        }


        // All remaining API endpoints require
        // a currently authenticated actor.

        this.auth.authenticateAuthorizationHeader(

            context.request.headers.get(
                'Authorization',
            ),

        );


        const donationResult =
            this.donationHandler.handle(context);

        if (donationResult !== undefined) {

            return donationResult;

        }


        const requestResult =
            this.requestHandler.handle(context);

        if (requestResult !== undefined) {

            return requestResult;

        }


        const allocationResult =
            this.allocationHandler.handle(context);

        if (allocationResult !== undefined) {

            return allocationResult;

        }


        const inventoryResult =
            this.inventoryHandler.handle(context);

        if (inventoryResult !== undefined) {

            return inventoryResult;

        }


        // Known API resource groups without
        // complete operational handlers yet.

        const knownPrefixes = [

            '/auth',

            '/users',

            '/admin',

            '/donor',

            '/ngo',

            '/collector',

            '/donations',

            '/requests',

            '/allocations',

            '/pickups',

            '/receipts',

            '/receipt-inventory',

            '/distributions',

            '/incidents',

            '/notifications',

            '/files',

            '/reports',

            '/public',

            '/system',

        ];


        const knownGroup =
            knownPrefixes.some(prefix =>

                context.path === prefix ||

                context.path.startsWith(
                    `${prefix}/`,
                ),

            );

        if (knownGroup) {

            return this.notImplemented(context);

        }


        throw new MockDatabaseError(

            API_ERROR_CODES.RESOURCE_NOT_FOUND,

            `API endpoint ${context.path} was not found.`,

            404,

        );

    }


    private notImplemented(
        context: MockApiRequestContext,
    ): never {

        throw new MockDatabaseError(

            API_ERROR_CODES.NOT_IMPLEMENTED,

            `Mock handler is not implemented for ` +
            `${context.method} ${context.path}.`,

            501,

        );

    }

}