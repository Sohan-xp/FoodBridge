/**
 * FoodBridge Mock Allocation API Handler
 *
 * Task: FE-005.11
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import type {
    AuthenticatedUser,
    FoodAllocation,
    FoodAllocationSummary,
    CancelAllocationRequest,
    ReleaseAllocationQuantityRequest,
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
    MockAllocationService,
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
    readVersion,
    readQuantity,
    readQuery,
    readPaginationQuery,
    decodeResourceId,
    methodNotAllowed,
} from './mock-request.utils';


@Injectable({
    providedIn: 'root',
})
export class MockAllocationHandler {

    private readonly database =
        inject(MockDatabaseService);

    private readonly auth =
        inject(MockAuthService);

    private readonly allocations =
        inject(MockAllocationService);


    handle(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        const path = context.path;

        if (

            path === API_ENDPOINTS.ALLOCATIONS.LIST ||

            path === API_ENDPOINTS.DONOR.ALLOCATIONS ||

            path === API_ENDPOINTS.NGO.ALLOCATIONS

        ) {

            if (context.method !== 'GET') {

                return methodNotAllowed(['GET']);

            }

            return this.list(context);

        }


        const match =
            /^\/allocations\/([^/]+)(?:\/(cancel|release-quantity|pickup-capacity|pickups|timeline))?$/
                .exec(path);

        if (!match?.[1]) {

            return undefined;

        }

        const id =
            decodeResourceId(match[1]);

        const action = match[2];

        const actor = this.getActor(context);


        const allocation =
            this.requireVisibleAllocation(
                actor,
                id,
            );


        switch (action) {

            case undefined:

                if (context.method !== 'GET') {

                    return methodNotAllowed(['GET']);

                }

                return mockApiResult(allocation);


            case 'pickup-capacity':

                if (context.method !== 'GET') {

                    return methodNotAllowed(['GET']);

                }

                return mockApiResult(

                    this.allocations.getPickupCapacity(

                        actor.id,

                        allocation.id,

                    ),

                );


            case 'pickups':

                if (context.method !== 'GET') {

                    return methodNotAllowed(['GET']);

                }

                return this.getPickups(
                    context,
                    allocation,
                );


            case 'timeline':

                if (context.method !== 'GET') {

                    return methodNotAllowed(['GET']);

                }

                return this.getTimeline(
                    allocation.id,
                );


            case 'cancel':

                if (context.method !== 'POST') {

                    return methodNotAllowed(['POST']);

                }

                return this.cancel(

                    context,

                    actor,

                    allocation,

                );


            case 'release-quantity':

                if (context.method !== 'POST') {

                    return methodNotAllowed(['POST']);

                }

                return this.releaseQuantity(

                    context,

                    actor,

                    allocation,

                );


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
                API_ENDPOINTS.DONOR.ALLOCATIONS &&

                actor.role !== 'DONOR'
            ) ||

            (
                context.path ===
                API_ENDPOINTS.NGO.ALLOCATIONS &&

                actor.role !== 'NGO'
            )

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ROLE_NOT_ALLOWED,

                'Your role cannot access this allocation list.',

                403,

            );

        }


        const pagination =
            readPaginationQuery(context);

        const status =
            readQuery(context, 'status');

        const donationId =
            readQuery(context, 'donationId');

        const requestId =
            readQuery(context, 'requestId');


        const records =
            this.database.findAll('allocations')

                .filter(allocation =>
                    this.isParticipant(actor, allocation),
                )

                .filter(allocation =>

                    (!status ||
                        allocation.status === status) &&

                    (!donationId ||
                        allocation.donationId === donationId) &&

                    (!requestId ||
                        allocation.requestId === requestId),

                )

                .map(allocation =>
                    this.toSummary(allocation),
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
                        item => item.approvedAt,

                },

            ),

            'Allocations retrieved successfully.',

        );

    }


    private cancel(
        context: MockApiRequestContext,
        actor: AuthenticatedUser,
        allocation: FoodAllocation,
    ): MockApiHandlerResult {

        this.assertMutationPermission(actor);

        const body =
            readMockBody(context);

        const payload: CancelAllocationRequest = {

            version:
                readVersion(body),

            donationVersion:
                readVersion(
                    body,
                    'donationVersion',
                ),

            reason:
                readRequiredString(
                    body,
                    'reason',
                ),

        };

        return mockApiResult(

            this.allocations.cancel(

                actor.id,

                allocation.id,

                payload,

            ),

            'Allocation cancelled successfully.',

        );

    }


    private releaseQuantity(
        context: MockApiRequestContext,
        actor: AuthenticatedUser,
        allocation: FoodAllocation,
    ): MockApiHandlerResult {

        this.assertMutationPermission(actor);

        const body =
            readMockBody(context);

        const payload: ReleaseAllocationQuantityRequest = {

            version:
                readVersion(body),

            donationVersion:
                readVersion(
                    body,
                    'donationVersion',
                ),

            quantity:
                readQuantity(
                    body,
                    'quantity',
                ),

            reason:
                readRequiredString(
                    body,
                    'reason',
                ),

        };

        return mockApiResult(

            this.allocations.releaseQuantity(

                actor.id,

                allocation.id,

                payload,

            ),

            'Allocation quantity released successfully.',

        );

    }


    private getPickups(
        context: MockApiRequestContext,
        allocation: FoodAllocation,
    ): MockApiHandlerResult {

        const pagination =
            readPaginationQuery(context);

        const records =
            this.database.findAll('pickups')

                .filter(pickup =>

                    pickup.allocationId ===
                    allocation.id,

                )

                .map(pickup => ({

                    id: pickup.id,

                    allocationId:
                        pickup.allocationId,

                    donationId:
                        pickup.donationId,

                    donationTitle:
                        pickup.donation.title,

                    status:
                        pickup.status,

                    donor:
                        pickup.donor,

                    ngo:
                        pickup.ngo,

                    plannedQuantity:
                        pickup.quantities.planned,

                    handedOverQuantity:
                        pickup.quantities.handedOver,

                    pickupCity:
                        pickup.pickupLocation
                            .location.address.city,

                    consumeBy:
                        pickup.donation.consumeBy,

                    createdAt:
                        pickup.createdAt,

                    version:
                        pickup.version,

                    ...(pickup.schedule
                        ? {
                            scheduledWindow:
                                pickup.schedule.window,
                        }
                        : {}),

                }));


        return mockApiResult(

            queryMockRecords(

                records,

                {

                    ...pagination,

                    searchFields: [

                        item => item.id,

                        item => item.donationTitle,

                        item => item.pickupCity,

                    ],

                    sortBy:
                        item => item.createdAt,

                },

            ),

        );

    }


    private getTimeline(
        allocationId: string,
    ): MockApiHandlerResult {

        const events =
            this.database.findAll('allocationEvents')

                .filter(event =>

                    event.allocationId ===
                    allocationId,

                )

                .sort(
                    (first, second) =>

                        Date.parse(first.occurredAt) -

                        Date.parse(second.occurredAt),
                );


        return mockApiResult({

            entityId: allocationId,

            events,

            transitions: events.flatMap(event =>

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

            ),

        });

    }


    private requireVisibleAllocation(
        actor: AuthenticatedUser,
        id: string,
    ): FoodAllocation {

        this.assertReadPermission(actor);

        const allocation =
            this.database.requireById(

                'allocations',

                id,

            );

        if (!this.isParticipant(
            actor,
            allocation,
        )) {

            throw new MockDatabaseError(

                API_ERROR_CODES.RESOURCE_ACCESS_DENIED,

                'You cannot access this allocation.',

                403,

            );

        }

        return allocation;

    }


    private assertReadPermission(
        actor: AuthenticatedUser,
    ): void {

        if (

            actor.role !== 'DONOR' &&

            actor.role !== 'NGO'

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ROLE_NOT_ALLOWED,

                'This role cannot access food allocations.',

                403,

            );

        }

        assertMockPermission(

            actor,

            PERMISSIONS.ALLOCATION_VIEW_OWN,

        );

    }


    private assertMutationPermission(
        actor: AuthenticatedUser,
    ): void {

        this.assertReadPermission(actor);

        // Temporary capability mapping until
        // dedicated allocation permissions are added.

        assertMockPermission(

            actor,

            actor.role === 'DONOR'

                ? PERMISSIONS.FOOD_REQUEST_APPROVE

                : PERMISSIONS.FOOD_REQUEST_CANCEL,

        );

    }


    private isParticipant(
        actor: AuthenticatedUser,
        allocation: FoodAllocation,
    ): boolean {

        return (

            (
                actor.role === 'DONOR' &&

                actor.donorProfileId ===
                allocation.donorId
            ) ||

            (
                actor.role === 'NGO' &&

                actor.ngoId === allocation.ngoId
            )

        );

    }


    private toSummary(
        allocation: FoodAllocation,
    ): FoodAllocationSummary {

        return {

            id: allocation.id,

            requestId:
                allocation.requestId,

            donationId:
                allocation.donationId,

            donationTitle:
                allocation.donation.title,

            donor:
                allocation.donor,

            ngo:
                allocation.ngo,

            status:
                allocation.status,

            quantities:
                allocation.quantities,

            pickupWindow:
                allocation.pickupWindow,

            reservationExpiresAt:
                allocation.reservationExpiresAt,

            approvedAt:
                allocation.approvedAt,

            version:
                allocation.version,

        };

    }

}