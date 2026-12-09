/**
 * FoodBridge Mock Inventory API Handler
 *
 * Task: FE-005.11
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import type {
    ReceiptInventoryFilterParams,
    MarkReceiptInventoryUnavailableRequest,
} from '../../core/models';

import {
    PERMISSIONS,
} from '../../core/models';

import {
    API_ENDPOINTS,
} from '../../core/constants';

import {
    MockAuthService,
    MockInventoryService,
    assertMockPermission,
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
    readQuantity,
    readVersion,
    readQuery,
    readBooleanQuery,
    readPaginationQuery,
    decodeResourceId,
    methodNotAllowed,
} from './mock-request.utils';


@Injectable({
    providedIn: 'root',
})
export class MockInventoryHandler {

    private readonly auth =
        inject(MockAuthService);

    private readonly inventory =
        inject(MockInventoryService);


    handle(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        const path = context.path;

        if (path === API_ENDPOINTS.RECEIPTS.INVENTORY) {

            if (context.method !== 'GET') {

                return methodNotAllowed(['GET']);

            }

            const actor =
                this.auth
                    .authenticateAuthorizationHeader(

                        context.request.headers.get(
                            'Authorization',
                        ),

                    ).user;

            assertMockPermission(

                actor,

                PERMISSIONS.RECEIPT_INVENTORY_VIEW,

            );

            const pickupId =
                readQuery(context, 'pickupId');

            const donationId =
                readQuery(context, 'donationId');

            const filters: ReceiptInventoryFilterParams = {

                ...readPaginationQuery(context),

                availableOnly:
                    readBooleanQuery(
                        context,
                        'availableOnly',
                    ),

                includeExpired:
                    readBooleanQuery(
                        context,
                        'includeExpired',
                    ),

                ...(pickupId !== undefined
                    ? { pickupId }
                    : {}),

                ...(donationId !== undefined
                    ? { donationId }
                    : {}),

            };

            return mockApiResult(

                this.inventory.list(

                    actor.id,

                    filters,

                ),

                'Receipt inventory retrieved successfully.',

            );

        }


        const match =
            /^\/receipt-inventory\/([^/]+)(?:\/(mark-unavailable))?$/
                .exec(path);

        if (!match?.[1]) {

            return undefined;

        }


        const id =
            decodeResourceId(match[1]);

        const action = match[2];

        const actor =
            this.auth
                .authenticateAuthorizationHeader(

                    context.request.headers.get(
                        'Authorization',
                    ),

                ).user;


        if (!action) {

            if (context.method !== 'GET') {

                return methodNotAllowed(['GET']);

            }

            assertMockPermission(

                actor,

                PERMISSIONS.RECEIPT_INVENTORY_VIEW,

            );

            return mockApiResult(

                this.inventory.getById(

                    actor.id,

                    id,

                ),

            );

        }


        if (context.method !== 'POST') {

            return methodNotAllowed(['POST']);

        }


        assertMockPermission(

            actor,

            PERMISSIONS.RECEIPT_INVENTORY_MANAGE,

        );

        const body =
            readMockBody(context);

        const payload:
            MarkReceiptInventoryUnavailableRequest = {

            version:
                readVersion(body),

            quantity:
                readQuantity(body, 'quantity'),

            reason:
                readRequiredString(body, 'reason'),

        };

        return mockApiResult(

            this.inventory.markUnavailable(

                actor.id,

                id,

                payload,

            ),

            'Receipt inventory updated successfully.',

        );

    }

}