/**
 * FoodBridge Mock Food Request API Handler
 *
 * Task: FE-005.11
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import type {
    AuthenticatedUser,
    FoodRequest,
    FoodRequestSummary,
    CreateFoodRequestRequest,
    ApproveFoodRequestRequest,
    RejectFoodRequestRequest,
    CancelFoodRequestRequest,
} from '../../core/models';

import {
    API_ERROR_CODES,
    PERMISSIONS,
} from '../../core/models';

import {
    API_ENDPOINTS,
} from '../../core/constants';

import {
    MockAuthService,
    MockDatabaseService,
    MockRequestService,
    MockDatabaseError,
    assertMockPermission,
    queryMockRecords,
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
    readOptionalTimeWindow,
    readQuantity,
    readVersion,
    readQuery,
    readPaginationQuery,
    decodeResourceId,
    methodNotAllowed,
} from './mock-request.utils';


@Injectable({
    providedIn: 'root',
})
export class MockFoodRequestHandler {

    private readonly database =
        inject(MockDatabaseService);

    private readonly auth =
        inject(MockAuthService);

    private readonly requests =
        inject(MockRequestService);


    handle(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        const path = context.path;


        if (path === API_ENDPOINTS.REQUESTS.LIST) {

            if (context.method === 'GET') {

                return this.list(context);

            }

            if (context.method === 'POST') {

                return this.create(context);

            }

            return methodNotAllowed(['GET', 'POST']);

        }


        if (

            path === API_ENDPOINTS.DONOR.REQUESTS ||

            path === API_ENDPOINTS.NGO.REQUESTS

        ) {

            if (context.method !== 'GET') {

                return methodNotAllowed(['GET']);

            }

            return this.list(context);

        }


        const match =
            /^\/requests\/([^/]+)(?:\/(approve|reject|cancel|timeline))?$/
                .exec(path);

        if (!match?.[1]) {

            return undefined;

        }

        const id =
            decodeResourceId(match[1]);

        const action = match[2];


        if (!action) {

            if (context.method !== 'GET') {

                return methodNotAllowed(['GET']);

            }

            return this.getById(context, id);

        }


        if (action === 'timeline') {

            if (context.method !== 'GET') {

                return methodNotAllowed(['GET']);

            }

            return this.getTimeline(context, id);

        }


        if (context.method !== 'POST') {

            return methodNotAllowed(['POST']);

        }


        switch (action) {

            case 'approve':

                return this.approve(context, id);


            case 'reject':

                return this.reject(context, id);


            case 'cancel':

                return this.cancel(context, id);


            default:

                return undefined;

        }

    }


    private getActor(
        context: MockApiRequestContext,
    ): AuthenticatedUser {

        return this.auth
            .authenticateAuthorizationHeader(

                context.request.headers.get(
                    'Authorization',
                ),

            ).user;

    }


    private list(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        const actor = this.getActor(context);

        this.assertReadPermission(actor);


        if (

            (
                context.path ===
                API_ENDPOINTS.DONOR.REQUESTS &&

                actor.role !== 'DONOR'
            ) ||

            (
                context.path ===
                API_ENDPOINTS.NGO.REQUESTS &&

                actor.role !== 'NGO'
            )

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ROLE_NOT_ALLOWED,

                'Your role cannot access this request list.',

                403,

            );

        }


        const pagination =
            readPaginationQuery(context);

        const status =
            readQuery(context, 'status');

        const donationId =
            readQuery(context, 'donationId');

        const ngoId =
            readQuery(context, 'ngoId');

        const donorId =
            readQuery(context, 'donorId');


        const records =
            this.database.findAll('requests')

                .filter(request =>
                    this.isParticipant(actor, request),
                )

                .filter(request =>

                    (!status ||
                        request.status === status) &&

                    (!donationId ||
                        request.donationId === donationId) &&

                    (!ngoId ||
                        request.ngoId === ngoId) &&

                    (!donorId ||
                        request.donorId === donorId),

                )

                .map(request =>
                    this.toSummary(request),
                );


        return mockApiResult(

            queryMockRecords(

                records,

                {

                    ...pagination,

                    searchFields: [

                        item => item.id,

                        item => item.donationTitle,

                        item => item.ngo.organizationName,

                        item => item.donor.displayName,

                    ],

                    sortBy:
                        item => item.requestedAt,

                },

            ),

            'Food requests retrieved successfully.',

        );

    }


    private getById(
        context: MockApiRequestContext,
        id: string,
    ): MockApiHandlerResult {

        const request =
            this.requireVisibleRequest(
                context,
                id,
            );

        return mockApiResult(

            request,

            'Food request retrieved successfully.',

        );

    }


    private create(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        const actor = this.getActor(context);

        assertMockPermission(

            actor,

            PERMISSIONS.FOOD_REQUEST_CREATE,

        );

        const body =
            readMockBody(context);

        const message =
            readOptionalString(body, 'message');

        const intendedUse =
            readOptionalString(body, 'intendedUse');

        const preferredPickupWindow =
            readOptionalTimeWindow(
                body,
                'preferredPickupWindow',
            );


        const payload: CreateFoodRequestRequest = {

            donationId:
                readRequiredString(
                    body,
                    'donationId',
                    200,
                ),

            requestedQuantity:
                readQuantity(
                    body,
                    'requestedQuantity',
                ),

            ...(message !== undefined
                ? { message }
                : {}),

            ...(intendedUse !== undefined
                ? { intendedUse }
                : {}),

            ...(preferredPickupWindow !== undefined
                ? { preferredPickupWindow }
                : {}),

        };


        const result =
            this.requests.create(

                actor.id,

                payload,

            );

        return mockApiResult(

            result,

            'Food request submitted successfully.',

            201,

        );

    }


    private approve(
        context: MockApiRequestContext,
        id: string,
    ): MockApiHandlerResult {

        const actor = this.getActor(context);

        assertMockPermission(

            actor,

            PERMISSIONS.FOOD_REQUEST_APPROVE,

        );

        const body =
            readMockBody(context);

        const remarks =
            readOptionalString(body, 'remarks');


        const payload: ApproveFoodRequestRequest = {

            version:
                readVersion(body),

            donationVersion:
                readVersion(
                    body,
                    'donationVersion',
                ),

            approvedQuantity:
                readQuantity(
                    body,
                    'approvedQuantity',
                ),

            ...(remarks !== undefined
                ? { remarks }
                : {}),

        };


        return mockApiResult(

            this.requests.approve(

                actor.id,

                id,

                payload,

            ),

            'Food request approved successfully.',

        );

    }


    private reject(
        context: MockApiRequestContext,
        id: string,
    ): MockApiHandlerResult {

        const actor = this.getActor(context);

        assertMockPermission(

            actor,

            PERMISSIONS.FOOD_REQUEST_REJECT,

        );

        const body =
            readMockBody(context);

        const payload: RejectFoodRequestRequest = {

            version:
                readVersion(body),

            reason:
                readRequiredString(body, 'reason'),

        };

        return mockApiResult(

            this.requests.reject(

                actor.id,

                id,

                payload,

            ),

            'Food request rejected successfully.',

        );

    }


    private cancel(
        context: MockApiRequestContext,
        id: string,
    ): MockApiHandlerResult {

        const actor = this.getActor(context);

        assertMockPermission(

            actor,

            PERMISSIONS.FOOD_REQUEST_CANCEL,

        );

        const body =
            readMockBody(context);

        const reason =
            readOptionalString(body, 'reason');

        const payload: CancelFoodRequestRequest = {

            version:
                readVersion(body),

            ...(reason !== undefined
                ? { reason }
                : {}),

        };

        return mockApiResult(

            this.requests.cancel(

                actor.id,

                id,

                payload,

            ),

            'Food request cancelled successfully.',

        );

    }


    private getTimeline(
        context: MockApiRequestContext,
        id: string,
    ): MockApiHandlerResult {

        this.requireVisibleRequest(context, id);

        const events =
            this.database.findAll('requestEvents')

                .filter(event =>
                    event.requestId === id,
                )

                .sort(
                    (first, second) =>

                        Date.parse(first.occurredAt) -

                        Date.parse(second.occurredAt),
                );


        const transitions = events.flatMap(event =>

            event.newStatus !== undefined &&

                event.previousStatus !== event.newStatus

                ? [{

                    previousStatus:
                        event.previousStatus ?? null,

                    newStatus:
                        event.newStatus,

                    changedAt:
                        event.occurredAt,

                    changedBy:
                        event.actor,

                }]

                : [],

        );

        return mockApiResult({

            entityId: id,

            events,

            transitions,

        });

    }


    private requireVisibleRequest(
        context: MockApiRequestContext,
        id: string,
    ): FoodRequest {

        const actor = this.getActor(context);

        this.assertReadPermission(actor);

        const request =
            this.database.requireById(
                'requests',
                id,
            );


        if (!this.isParticipant(
            actor,
            request,
        )) {

            throw new MockDatabaseError(

                API_ERROR_CODES.RESOURCE_ACCESS_DENIED,

                'You cannot access this food request.',

                403,

            );

        }

        return request;

    }


    private assertReadPermission(
        actor: AuthenticatedUser,
    ): void {

        if (actor.role === 'DONOR') {

            assertMockPermission(

                actor,

                PERMISSIONS.DONATION_REQUESTS_VIEW,

            );

        } else if (actor.role === 'NGO') {

            assertMockPermission(

                actor,

                PERMISSIONS.FOOD_REQUEST_VIEW_OWN,

            );

        } else {

            throw new MockDatabaseError(

                API_ERROR_CODES.ROLE_NOT_ALLOWED,

                'This role cannot access food requests.',

                403,

            );

        }

    }


    private isParticipant(
        actor: AuthenticatedUser,
        request: FoodRequest,
    ): boolean {

        return (

            (
                actor.role === 'DONOR' &&

                actor.donorProfileId ===
                request.donorId
            ) ||

            (
                actor.role === 'NGO' &&

                actor.ngoId ===
                request.ngoId
            )

        );

    }


    private toSummary(
        request: FoodRequest,
    ): FoodRequestSummary {

        return {

            id: request.id,

            donationId:
                request.donationId,

            donationTitle:
                request.donation.title,

            donor:
                request.donor,

            ngo:
                request.ngo,

            requestedQuantity:
                request.requestedQuantity,

            approvedQuantity:
                request.approvedQuantity,

            status:
                request.status,

            requestedAt:
                request.requestedAt,

            expiresAt:
                request.expiresAt,

            version:
                request.version,

            ...(request.allocationId !== undefined
                ? {
                    allocationId:
                        request.allocationId,
                }
                : {}),

        };

    }

}