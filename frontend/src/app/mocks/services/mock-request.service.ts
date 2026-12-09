/**
 * FoodBridge Mock Food Request Service
 *
 * Task: FE-005.09
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import type {
    EntityId,
    AuthenticatedUser,
    AuditActor,
    Permission,
    FoodRequest,
    FoodAllocation,
    Donation,
    DonationStatus,
    CreateFoodRequestRequest,
    ApproveFoodRequestRequest,
    RejectFoodRequestRequest,
    CancelFoodRequestRequest,
    ApproveFoodRequestResult,
    RejectFoodRequestResult,
    CancelFoodRequestResult,
    Quantity,
} from '../../core/models';

import {
    API_ERROR_CODES,
    PERMISSIONS,
    canDonationReceiveRequests,
    canReviewFoodRequest,
    isValidRequestApprovalQuantity,
    getRequestApprovalStatus,
    isPositiveQuantity,
    hasSameMeasurementUnit,
    isValidDateTimeRange,
} from '../../core/models';

import type {
    MockDatabase,
} from '../data/mock-database.model';

import {
    toSeedNgoSummary,
} from '../data/organizations.seed';

import {
    toRequestedDonationReference,
} from '../data/requests.seed';

import {
    MockDatabaseService,
} from './mock-database.service';

import {
    MockDatabaseError,
} from './mock-database-error';

import {
    requireMockEntity,
    assertMockVersion,
    createMockEntityMetadata,
    createMockResourceId,
    updateMockVersionedEntity,
    insertMockEntity,
    replaceMockEntity,
} from './mock-entity.utils';


@Injectable({
    providedIn: 'root',
})
export class MockRequestService {

    private readonly database =
        inject(MockDatabaseService);


    /**
     * Creates a request without reserving food.
     */
    create(
        actorUserId: EntityId,
        payload: CreateFoodRequestRequest,
    ): FoodRequest {

        return this.database.transaction(db => {

            const user = this.requireActor(

                db,

                actorUserId,

                'NGO',

                PERMISSIONS.FOOD_REQUEST_CREATE,

            );

            if (!user.ngoId) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.ACCESS_DENIED,

                    'NGO profile is missing.',

                    403,

                );

            }

            const ngo = requireMockEntity(

                db.ngos,

                user.ngoId,

                'NGO',

            );

            if (

                ngo.ownerUserId !== user.id ||

                ngo.status !== 'ACTIVE' ||

                ngo.verificationStatus !== 'APPROVED'

            ) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.NGO_NOT_VERIFIED,

                    'An active verified NGO is required.',

                    403,

                );

            }

            const donation = requireMockEntity(

                db.donations,

                payload.donationId,

                'Donation',

                API_ERROR_CODES.DONATION_NOT_FOUND,

            );

            const now = Date.now();

            const timestamp =
                new Date(now).toISOString();

            if (!canDonationReceiveRequests(
                donation,
                now,
            )) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.DONATION_UNAVAILABLE,

                    'This donation is not accepting requests.',

                    409,

                );

            }

            if (

                !isPositiveQuantity(
                    payload.requestedQuantity,
                ) ||

                !hasSameMeasurementUnit(

                    donation.quantities.total,

                    payload.requestedQuantity,

                ) ||

                payload.requestedQuantity.value >
                donation.quantities.available.value

            ) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.INVALID_REQUEST,

                    'Requested quantity is invalid or exceeds current availability.',

                    400,

                );

            }

            const duplicate =
                db.requests.some(request =>

                    request.donationId === donation.id &&

                    request.ngoId === ngo.id &&

                    request.status === 'PENDING',

                );

            if (duplicate) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.DUPLICATE_REQUEST,

                    'This NGO already has a pending request for the donation.',

                    409,

                );

            }


            if (payload.preferredPickupWindow) {

                const preferred =
                    payload.preferredPickupWindow;

                const donationWindow =
                    donation.pickup.window;

                if (

                    !isValidDateTimeRange(preferred) ||

                    Date.parse(preferred.startsAt) <
                    Date.parse(donationWindow.startsAt) ||

                    Date.parse(preferred.endsAt) >
                    Date.parse(donationWindow.endsAt) ||

                    Date.parse(preferred.endsAt) <= now

                ) {

                    throw new MockDatabaseError(

                        API_ERROR_CODES.VALIDATION_ERROR,

                        'Preferred pickup window is invalid.',

                        400,

                    );

                }

            }


            const expiresAt = new Date(

                Math.min(

                    Date.parse(
                        donation.foodSafety.consumeBy,
                    ),

                    Date.parse(
                        donation.pickup.window.endsAt,
                    ),

                    Date.parse(
                        payload.preferredPickupWindow?.endsAt ??
                        donation.pickup.window.endsAt,
                    ),

                ),

            ).toISOString();


            const request: FoodRequest = {

                ...createMockEntityMetadata(

                    createMockResourceId('REQ'),

                    timestamp,

                ),

                donationId: donation.id,

                donation:
                    toRequestedDonationReference(donation),

                donorId: donation.donorId,

                donor: donation.donor,

                ngoId: ngo.id,

                ngo: toSeedNgoSummary(ngo),

                requestedBy: user.id,

                requestedQuantity:
                    payload.requestedQuantity,

                approvedQuantity: null,

                status: 'PENDING',

                requestedAt: timestamp,

                expiresAt,

                ...(payload.message !== undefined
                    ? {
                        message: payload.message,
                    }
                    : {}),

                ...(payload.intendedUse !== undefined
                    ? {
                        intendedUse: payload.intendedUse,
                    }
                    : {}),

                ...(payload.preferredPickupWindow
                    ? {
                        preferredPickupWindow:
                            payload.preferredPickupWindow,
                    }
                    : {}),

            };


            insertMockEntity(
                db.requests,
                request,
            );


            replaceMockEntity(

                db.donations,

                updateMockVersionedEntity(

                    donation,

                    {

                        activity: {

                            ...donation.activity,

                            totalRequests:
                                donation.activity.totalRequests + 1,

                            pendingRequests:
                                donation.activity.pendingRequests + 1,

                        },

                    },

                    timestamp,

                ),

            );


            const actor =
                this.toAuditActor(user);


            db.requestEvents.push({

                id: createMockResourceId('EVT'),

                requestId: request.id,

                donationId: donation.id,

                type: 'REQUEST_CREATED',

                occurredAt: timestamp,

                actor,

                description:
                    'NGO submitted a food request.',

                quantity:
                    request.requestedQuantity,

                newStatus: 'PENDING',

            });


            db.donationEvents.push({

                id: createMockResourceId('EVT'),

                donationId: donation.id,

                type: 'REQUEST_RECEIVED',

                occurredAt: timestamp,

                actor,

                description:
                    'New NGO food request received.',

                quantityChange: {

                    quantity:
                        request.requestedQuantity,

                },

                references: {

                    requestId: request.id,

                },

            });

            return request;

        });

    }


    /**
     * Atomically approves a request, creates
     * an allocation and reserves donation stock.
     */
    approve(
        actorUserId: EntityId,
        requestId: EntityId,
        payload: ApproveFoodRequestRequest,
    ): ApproveFoodRequestResult {

        return this.database.transaction(db => {

            const user = this.requireActor(

                db,

                actorUserId,

                'DONOR',

                PERMISSIONS.FOOD_REQUEST_APPROVE,

            );

            const request = requireMockEntity(

                db.requests,

                requestId,

                'Food request',

                API_ERROR_CODES.REQUEST_NOT_FOUND,

            );

            const donation = requireMockEntity(

                db.donations,

                request.donationId,

                'Donation',

                API_ERROR_CODES.DONATION_NOT_FOUND,

            );

            this.assertDonorOwnership(
                db,
                user,
                donation,
            );

            assertMockVersion(
                request,
                payload.version,
            );

            assertMockVersion(
                donation,
                payload.donationVersion,
            );

            const now = Date.now();

            const timestamp =
                new Date(now).toISOString();

            this.assertReviewableRequest(
                request,
                now,
            );

            if (!canDonationReceiveRequests(
                donation,
                now,
            )) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.DONATION_UNAVAILABLE,

                    'Donation is no longer available.',

                    409,

                );

            }


            const ngo = requireMockEntity(

                db.ngos,

                request.ngoId,

                'NGO',

            );

            const ngoUser = requireMockEntity(

                db.users,

                ngo.ownerUserId,

                'NGO account',

            );

            if (

                ngo.status !== 'ACTIVE' ||

                ngo.verificationStatus !== 'APPROVED' ||

                ngoUser.status !== 'ACTIVE' ||

                !ngoUser.emailVerified

            ) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.NGO_NOT_VERIFIED,

                    'The requesting NGO is no longer eligible.',

                    403,

                );

            }


            if (

                request.allocationId ||

                db.allocations.some(
                    item => item.requestId === request.id,
                )

            ) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.REQUEST_ALREADY_PROCESSED,

                    'An allocation already exists for this request.',

                    409,

                );

            }


            if (!isValidRequestApprovalQuantity(

                request.requestedQuantity,

                payload.approvedQuantity,

                donation.quantities.available,

            )) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.INVALID_APPROVAL_QUANTITY,

                    'Approval exceeds the requested or available quantity.',

                    409,

                );

            }


            const approved =
                payload.approvedQuantity;

            const approvalStatus =
                getRequestApprovalStatus(

                    request.requestedQuantity,

                    approved,

                );

            const pickupWindow =
                request.preferredPickupWindow ??
                donation.pickup.window;

            const reservationDeadline = Math.min(

                Date.parse(pickupWindow.endsAt),

                Date.parse(
                    donation.pickup.window.endsAt,
                ),

                Date.parse(
                    donation.foodSafety.consumeBy,
                ),

            );

            if (

                !isValidDateTimeRange(pickupWindow) ||

                Date.parse(pickupWindow.startsAt) <
                Date.parse(
                    donation.pickup.window.startsAt,
                ) ||

                Date.parse(pickupWindow.endsAt) >
                Date.parse(
                    donation.pickup.window.endsAt,
                ) ||

                !Number.isFinite(reservationDeadline) ||

                reservationDeadline <= now

            ) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.PICKUP_WINDOW_EXPIRED,

                    'The requested pickup window is no longer eligible.',

                    409,

                );

            }


            const allocationId =
                createMockResourceId('ALC');

            const zero = (): Quantity => ({

                value: 0,

                unit: approved.unit,

            });

            const actor =
                this.toAuditActor(user);


            const allocation: FoodAllocation = {

                ...createMockEntityMetadata(

                    allocationId,

                    timestamp,

                ),

                requestId: request.id,

                donationId: donation.id,

                donation:
                    toRequestedDonationReference(donation),

                donorId: donation.donorId,

                donor: donation.donor,

                ngoId: ngo.id,

                ngo: toSeedNgoSummary(ngo),

                status: 'RESERVED',

                quantities: {

                    approved,

                    reserved: approved,

                    collected: zero(),

                    released: zero(),

                    unavailable: zero(),

                },

                approvedBy: user.id,

                approvedAt: timestamp,

                reservationExpiresAt:
                    new Date(
                        reservationDeadline,
                    ).toISOString(),

                pickupWindow,

                pickupProgress: {

                    totalPickups: 0,

                    activePickups: 0,

                    completedPickups: 0,

                    cancelledPickups: 0,

                },

                ...(payload.remarks !== undefined
                    ? {
                        remarks: payload.remarks,
                    }
                    : {}),

            };


            const updatedRequest =
                updateMockVersionedEntity(

                    request,

                    {

                        status: approvalStatus,

                        approvedQuantity: approved,

                        allocationId,

                        decision: {

                            type: approvalStatus,

                            approvedQuantity: approved,

                            decidedAt: timestamp,

                            decidedBy: actor,

                            ...(payload.remarks !== undefined
                                ? {
                                    remarks: payload.remarks,
                                }
                                : {}),

                        },

                    },

                    timestamp,

                );


            const availableValue =

                donation.quantities.available.value -

                approved.value;

            const reservedValue =

                donation.quantities.reserved.value +

                approved.value;

            const allocatedValue =

                reservedValue +

                donation.quantities.collected.value;


            const donationStatus: DonationStatus =

                availableValue === 0

                    ? 'FULLY_ALLOCATED'

                    : 'PARTIALLY_ALLOCATED';


            const updatedDonation =
                updateMockVersionedEntity(

                    donation,

                    {

                        status: donationStatus,

                        quantities: {

                            ...donation.quantities,

                            available: {

                                ...approved,

                                value: availableValue,

                            },

                            reserved: {

                                ...approved,

                                value: reservedValue,

                            },

                            allocated: {

                                ...approved,

                                value: allocatedValue,

                            },

                        },

                        activity: {

                            ...donation.activity,

                            pendingRequests:
                                donation.activity.pendingRequests - 1,

                            approvedRequests:
                                donation.activity.approvedRequests + 1,

                            totalAllocations:
                                donation.activity.totalAllocations + 1,

                            activeAllocations:
                                donation.activity.activeAllocations + 1,

                        },

                    },

                    timestamp,

                );


            insertMockEntity(
                db.allocations,
                allocation,
            );

            replaceMockEntity(
                db.requests,
                updatedRequest,
            );

            replaceMockEntity(
                db.donations,
                updatedDonation,
            );


            db.requestEvents.push({

                id: createMockResourceId('EVT'),

                donationId: donation.id,

                requestId: request.id,

                allocationId,

                type:

                    approvalStatus === 'APPROVED'

                        ? 'REQUEST_APPROVED'

                        : 'REQUEST_PARTIALLY_APPROVED',

                occurredAt: timestamp,

                actor,

                description:
                    'Donor approved the food request.',

                previousStatus: 'PENDING',

                newStatus: approvalStatus,

                quantity: approved,

            });


            db.allocationEvents.push({

                id: createMockResourceId('EVT'),

                donationId: donation.id,

                allocationId,

                requestId: request.id,

                type: 'ALLOCATION_CREATED',

                occurredAt: timestamp,

                actor,

                description:
                    'Food allocation created.',

                newStatus: 'RESERVED',

                quantity: approved,

            });


            db.donationEvents.push({

                id: createMockResourceId('EVT'),

                donationId: donation.id,

                type: 'QUANTITY_RESERVED',

                occurredAt: timestamp,

                actor,

                description:
                    'Food quantity reserved for NGO.',

                previousStatus: donation.status,

                newStatus: donationStatus,

                quantityChange: {

                    quantity: approved,

                    previousAvailable:
                        donation.quantities.available,

                    newAvailable:
                        updatedDonation.quantities.available,

                },

                references: {

                    requestId: request.id,

                    allocationId,

                },

            });


            return {

                request: updatedRequest,

                allocation,

                donation: updatedDonation,

                processedAt: timestamp,

            };

        });

    }


    /**
     * Donor rejection of a pending request.
     */
    reject(
        actorUserId: EntityId,
        requestId: EntityId,
        payload: RejectFoodRequestRequest,
    ): RejectFoodRequestResult {

        return this.database.transaction(db => {

            const user = this.requireActor(

                db,

                actorUserId,

                'DONOR',

                PERMISSIONS.FOOD_REQUEST_REJECT,

            );

            const request = requireMockEntity(

                db.requests,

                requestId,

                'Food request',

                API_ERROR_CODES.REQUEST_NOT_FOUND,

            );

            const donation = requireMockEntity(

                db.donations,

                request.donationId,

                'Donation',

                API_ERROR_CODES.DONATION_NOT_FOUND,

            );

            this.assertDonorOwnership(
                db,
                user,
                donation,
            );

            assertMockVersion(
                request,
                payload.version,
            );

            const now = Date.now();

            this.assertReviewableRequest(
                request,
                now,
            );

            const reason =
                payload.reason.trim();

            if (!reason) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.VALIDATION_ERROR,

                    'Rejection reason is required.',

                    400,

                );

            }

            const timestamp =
                new Date(now).toISOString();

            const actor =
                this.toAuditActor(user);


            const updatedRequest =
                updateMockVersionedEntity(

                    request,

                    {

                        status: 'REJECTED',

                        approvedQuantity: null,

                        decision: {

                            type: 'REJECTED',

                            decidedAt: timestamp,

                            decidedBy: actor,

                            reason,

                        },

                    },

                    timestamp,

                );


            replaceMockEntity(
                db.requests,
                updatedRequest,
            );

            replaceMockEntity(

                db.donations,

                updateMockVersionedEntity(

                    donation,

                    {

                        activity: {

                            ...donation.activity,

                            pendingRequests:
                                donation.activity.pendingRequests - 1,

                            rejectedRequests:
                                donation.activity.rejectedRequests + 1,

                        },

                    },

                    timestamp,

                ),

            );


            db.requestEvents.push({

                id: createMockResourceId('EVT'),

                donationId: donation.id,

                requestId,

                type: 'REQUEST_REJECTED',

                occurredAt: timestamp,

                actor,

                description:
                    'Food request rejected by donor.',

                previousStatus: 'PENDING',

                newStatus: 'REJECTED',

                remarks: reason,

            });


            db.donationEvents.push({

                id: createMockResourceId('EVT'),

                donationId: donation.id,

                type: 'REQUEST_REJECTED',

                occurredAt: timestamp,

                actor,

                description:
                    'Donor rejected an NGO request.',

                references: {

                    requestId,

                },

            });


            return {

                request: updatedRequest,

                processedAt: timestamp,

            };

        });

    }


    /**
     * NGO withdrawal of its pending request.
     */
    cancel(
        actorUserId: EntityId,
        requestId: EntityId,
        payload: CancelFoodRequestRequest,
    ): CancelFoodRequestResult {

        return this.database.transaction(db => {

            const user = this.requireActor(

                db,

                actorUserId,

                'NGO',

                PERMISSIONS.FOOD_REQUEST_CANCEL,

            );

            const request = requireMockEntity(

                db.requests,

                requestId,

                'Food request',

                API_ERROR_CODES.REQUEST_NOT_FOUND,

            );

            if (

                !user.ngoId ||

                user.ngoId !== request.ngoId

            ) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.RESOURCE_ACCESS_DENIED,

                    'This request belongs to another NGO.',

                    403,

                );

            }

            assertMockVersion(
                request,
                payload.version,
            );

            const now = Date.now();

            this.assertReviewableRequest(
                request,
                now,
            );

            const donation = requireMockEntity(

                db.donations,

                request.donationId,

                'Donation',

            );

            const timestamp =
                new Date(now).toISOString();

            const actor =
                this.toAuditActor(user);


            const updatedRequest =
                updateMockVersionedEntity(

                    request,

                    {

                        status: 'CANCELLED',

                        cancelledAt: timestamp,

                        ...(payload.reason !== undefined
                            ? {
                                cancellationReason:
                                    payload.reason,
                            }
                            : {}),

                    },

                    timestamp,

                );


            replaceMockEntity(
                db.requests,
                updatedRequest,
            );


            replaceMockEntity(

                db.donations,

                updateMockVersionedEntity(

                    donation,

                    {

                        activity: {

                            ...donation.activity,

                            pendingRequests:
                                donation.activity.pendingRequests - 1,

                        },

                    },

                    timestamp,

                ),

            );


            db.requestEvents.push({

                id: createMockResourceId('EVT'),

                requestId,

                donationId: donation.id,

                type: 'REQUEST_CANCELLED',

                occurredAt: timestamp,

                actor,

                description:
                    'NGO withdrew its food request.',

                previousStatus: 'PENDING',

                newStatus: 'CANCELLED',

                ...(payload.reason !== undefined
                    ? {
                        remarks: payload.reason,
                    }
                    : {}),

            });


            return {

                request: updatedRequest,

                processedAt: timestamp,

            };

        });

    }


    private requireActor(
        db: MockDatabase,
        userId: EntityId,
        role: 'DONOR' | 'NGO',
        permission: Permission,
    ): AuthenticatedUser {

        const user = requireMockEntity(

            db.users,

            userId,

            'User',

        );

        if (

            user.role !== role ||

            user.status !== 'ACTIVE' ||

            !user.emailVerified ||

            !user.permissions.includes(permission)

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ACCESS_DENIED,

                'User is not eligible for this operation.',

                403,

            );

        }

        return user;

    }


    private assertDonorOwnership(
        db: MockDatabase,
        user: AuthenticatedUser,
        donation: Donation,
    ): void {

        const donor = requireMockEntity(

            db.donors,

            donation.donorId,

            'Donor',

        );

        if (

            donor.userId !== user.id ||

            user.donorProfileId !== donation.donorId

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.RESOURCE_ACCESS_DENIED,

                'This donation belongs to another donor.',

                403,

            );

        }

    }


    private assertReviewableRequest(
        request: FoodRequest,
        referenceTime: number,
    ): void {

        if (request.status !== 'PENDING') {

            throw new MockDatabaseError(

                API_ERROR_CODES.REQUEST_ALREADY_PROCESSED,

                'This request has already been processed.',

                409,

            );

        }

        if (!canReviewFoodRequest(
            request,
            referenceTime,
        )) {

            throw new MockDatabaseError(

                API_ERROR_CODES.REQUEST_EXPIRED,

                'This food request has expired.',

                409,

            );

        }

    }


    private toAuditActor(
        user: AuthenticatedUser,
    ): AuditActor {

        return {

            type: 'USER',

            userId: user.id,

            displayName: user.fullName,

        };

    }

}