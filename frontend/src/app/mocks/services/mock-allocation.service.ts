/**
 * FoodBridge Mock Allocation Service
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
    FoodAllocation,
    Donation,
    DonationStatus,
    AllocationStatus,
    AllocationPickupCapacity,
    AllocationChangeResult,
    CancelAllocationRequest,
    ReleaseAllocationQuantityRequest,
    Quantity,
    AuditActor,
} from '../../core/models';

import {
    API_ERROR_CODES,
    canCancelFoodAllocation,
    canReleaseAllocationQuantity,
    isActiveAllocationStatus,
    isTerminalDonationStatus,
    getFoodTimeEligibility,
} from '../../core/models';

import type {
    MockDatabase,
} from '../data/mock-database.model';

import {
    MockDatabaseService,
} from './mock-database.service';

import {
    MockDatabaseError,
} from './mock-database-error';

import {
    requireMockEntity,
    assertMockVersion,
    updateMockVersionedEntity,
    replaceMockEntity,
    createMockResourceId,
} from './mock-entity.utils';


@Injectable({
    providedIn: 'root',
})
export class MockAllocationService {

    private readonly database =
        inject(MockDatabaseService);


    /**
     * Retrieves current pickup planning capacity.
     *
     * Only existing allocation reservations
     * can be earmarked for new pickups.
     */
    getPickupCapacity(
        actorUserId: EntityId,
        allocationId: EntityId,
    ): AllocationPickupCapacity {

        const allocation =
            this.database.requireById(

                'allocations',

                allocationId,

            );

        const user =
            this.database.requireById(

                'users',

                actorUserId,

            );

        this.assertParticipant(
            user,
            allocation,
        );

        const pickups =
            this.database.findAll('pickups');

        const outstanding = pickups

            .filter(pickup =>

                pickup.allocationId === allocationId &&

                [

                    'PENDING_SCHEDULING',

                    'SCHEDULED',

                    'ASSIGNED',

                    'ACCEPTED',

                    'ARRIVED',

                    'INSPECTED',

                ].includes(pickup.status),

            )

            .reduce(

                (total, pickup) =>

                    total +

                    pickup.quantities.planned.value,

                0,

            );


        const reserved =
            allocation.quantities.reserved;

        if (outstanding > reserved.value) {

            throw new MockDatabaseError(

                API_ERROR_CODES.PICKUP_CAPACITY_EXCEEDED,

                'Existing pickup plans exceed the reservation.',

                409,

            );

        }

        return {

            allocationId,

            reservedQuantity: reserved,

            plannedOutstandingQuantity: {

                unit: reserved.unit,

                value: outstanding,

            },

            remainingPlannableQuantity: {

                unit: reserved.unit,

                value: reserved.value - outstanding,

            },

        };

    }


    /**
     * Cancels an allocation before any collection.
     */
    cancel(
        actorUserId: EntityId,
        allocationId: EntityId,
        payload: CancelAllocationRequest,
    ): AllocationChangeResult {

        return this.database.transaction(db => {

            const allocation = requireMockEntity(

                db.allocations,

                allocationId,

                'Allocation',

                API_ERROR_CODES.ALLOCATION_NOT_FOUND,

            );

            const user = requireMockEntity(

                db.users,

                actorUserId,

                'User',

            );

            this.assertParticipant(
                user,
                allocation,
            );

            this.assertEligibleNgo(
                db,
                user,
            );

            if (!canCancelFoodAllocation(
                allocation,
            )) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.INVALID_ALLOCATION_STATUS,

                    'This allocation cannot be cancelled.',

                    409,

                );

            }

            return this.releaseWithinTransaction(

                db,

                user,

                allocation,

                payload.version,

                payload.donationVersion,

                allocation.quantities.reserved,

                payload.reason,

                true,

            );

        });

    }


    /**
     * Releases a specific outstanding quantity.
     */
    releaseQuantity(
        actorUserId: EntityId,
        allocationId: EntityId,
        payload: ReleaseAllocationQuantityRequest,
    ): AllocationChangeResult {

        return this.database.transaction(db => {

            const allocation = requireMockEntity(

                db.allocations,

                allocationId,

                'Allocation',

                API_ERROR_CODES.ALLOCATION_NOT_FOUND,

            );

            const user = requireMockEntity(

                db.users,

                actorUserId,

                'User',

            );

            this.assertParticipant(
                user,
                allocation,
            );

            this.assertEligibleNgo(
                db,
                user,
            );

            return this.releaseWithinTransaction(

                db,

                user,

                allocation,

                payload.version,

                payload.donationVersion,

                payload.quantity,

                payload.reason,

                false,

            );

        });

    }


    private releaseWithinTransaction(
        db: MockDatabase,
        user: AuthenticatedUser,
        allocation: FoodAllocation,
        allocationVersion: number,
        donationVersion: number,
        quantity: Quantity,
        reason: string,
        cancelEntireAllocation: boolean,
    ): AllocationChangeResult {

        const donation = requireMockEntity(

            db.donations,

            allocation.donationId,

            'Donation',

            API_ERROR_CODES.DONATION_NOT_FOUND,

        );

        assertMockVersion(

            allocation,

            allocationVersion,

        );

        assertMockVersion(

            donation,

            donationVersion,

        );

        const normalizedReason =
            reason.trim();

        if (!normalizedReason) {

            throw new MockDatabaseError(

                API_ERROR_CODES.VALIDATION_ERROR,

                'A release or cancellation reason is required.',

                400,

            );

        }

        if (!canReleaseAllocationQuantity(
            allocation,
            quantity,
        )) {

            throw new MockDatabaseError(

                API_ERROR_CODES.INVALID_RELEASE_QUANTITY,

                'The selected quantity cannot be released.',

                409,

            );

        }


        const outstandingPlans = db.pickups

            .filter(pickup =>

                pickup.allocationId === allocation.id &&

                [

                    'PENDING_SCHEDULING',

                    'SCHEDULED',

                    'ASSIGNED',

                    'ACCEPTED',

                    'ARRIVED',

                    'INSPECTED',

                ].includes(pickup.status),

            )

            .reduce(

                (total, pickup) =>

                    total +

                    pickup.quantities.planned.value,

                0,

            );


        const reservedAfterRelease =

            allocation.quantities.reserved.value -

            quantity.value;


        if (

            reservedAfterRelease <

            outstandingPlans

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.PICKUP_CAPACITY_EXCEEDED,

                'Cancel or adjust outstanding pickup plans before releasing this quantity.',

                409,

            );

        }


        const now = Date.now();

        const timestamp =
            new Date(now).toISOString();

        const actor: AuditActor = {

            type: 'USER',

            userId: user.id,

            displayName: user.fullName,

        };


        /**
         * Conservative mock availability policy.
         *
         * A release is not proof that food is safe.
         */
        const canReturnToAvailability =

            !isTerminalDonationStatus(
                donation.status,
            ) &&

            donation.status !== 'DRAFT' &&

            donation.foodSafety
                .donorSafetyDeclarationAccepted &&

            donation.foodSafety.declaredCondition ===
            'ACCEPTABLE' &&

            getFoodTimeEligibility(

                donation.foodSafety.consumeBy,

                now,

            ) === 'WITHIN_DECLARED_DEADLINE' &&

            Date.parse(
                donation.pickup.window.endsAt,
            ) > now;


        const q = (
            value: number,
        ): Quantity => ({

            unit: quantity.unit,

            value,

        });


        const nextAllocationStatus: AllocationStatus =

            cancelEntireAllocation

                ? 'CANCELLED'

                : reservedAfterRelease === 0

                    ? 'CLOSED'

                    : allocation.quantities.collected.value > 0

                        ? 'PARTIALLY_COLLECTED'

                        : 'RESERVED';


        const updatedAllocation =
            updateMockVersionedEntity(

                allocation,

                {

                    status: nextAllocationStatus,

                    quantities: {

                        ...allocation.quantities,

                        reserved:
                            q(reservedAfterRelease),

                        released: q(

                            allocation.quantities.released.value +

                            (
                                canReturnToAvailability
                                    ? quantity.value
                                    : 0
                            ),

                        ),

                        unavailable: q(

                            allocation.quantities.unavailable.value +

                            (
                                canReturnToAvailability
                                    ? 0
                                    : quantity.value
                            ),

                        ),

                    },

                    ...(nextAllocationStatus === 'CLOSED'
                        ? {

                            closure: {

                                reason:
                                    canReturnToAvailability

                                        ? 'RESERVATION_RELEASED'

                                        : 'FOOD_UNAVAILABLE',

                                remarks:
                                    normalizedReason,

                                closedAt: timestamp,

                                closedBy: actor,

                            },

                        }
                        : {}),

                    ...(cancelEntireAllocation
                        ? {

                            cancelledAt: timestamp,

                            cancellationReason:
                                normalizedReason,

                        }
                        : {}),

                },

                timestamp,

            );


        const reserved =

            donation.quantities.reserved.value -

            quantity.value;

        const collected =

            donation.quantities.collected.value;

        const available =

            donation.quantities.available.value +

            (
                canReturnToAvailability
                    ? quantity.value
                    : 0
            );

        const unavailable =

            donation.quantities.unavailable.value +

            (
                canReturnToAvailability
                    ? 0
                    : quantity.value
            );


        const allocated =
            reserved + collected;


        const nextDonationStatus =
            this.resolveDonationStatus(

                donation,

                allocated,

                available,

                now,

            );


        const allocationBecameTerminal =

            isActiveAllocationStatus(
                allocation.status,
            ) &&

            !isActiveAllocationStatus(
                nextAllocationStatus,
            );


        const updatedDonation =
            updateMockVersionedEntity(

                donation,

                {

                    status: nextDonationStatus,

                    quantities: {

                        ...donation.quantities,

                        reserved: q(reserved),

                        collected: q(collected),

                        allocated: q(allocated),

                        available: q(available),

                        unavailable: q(unavailable),

                    },

                    activity: {

                        ...donation.activity,

                        activeAllocations:

                            donation.activity.activeAllocations -

                            (
                                allocationBecameTerminal
                                    ? 1
                                    : 0
                            ),

                    },

                    ...(
                        nextDonationStatus === 'CLOSED' &&
                            !donation.closedAt

                            ? {

                                closedAt: timestamp,

                                closureReason:
                                    'No further quantity available.',

                            }

                            : {}
                    ),

                },

                timestamp,

            );


        replaceMockEntity(

            db.allocations,

            updatedAllocation,

        );

        replaceMockEntity(

            db.donations,

            updatedDonation,

        );


        db.allocationEvents.push({

            id: createMockResourceId('EVT'),

            donationId: donation.id,

            allocationId: allocation.id,

            requestId: allocation.requestId,

            type:
                canReturnToAvailability

                    ? 'QUANTITY_RELEASED'

                    : 'QUANTITY_MARKED_UNAVAILABLE',

            occurredAt: timestamp,

            actor,

            description:
                normalizedReason,

            quantity,

            previousStatus:
                allocation.status,

            newStatus:
                nextAllocationStatus,

        });


        db.donationEvents.push({

            id: createMockResourceId('EVT'),

            donationId: donation.id,

            type:
                canReturnToAvailability

                    ? 'RESERVATION_RELEASED'

                    : 'QUANTITY_MARKED_UNAVAILABLE',

            occurredAt: timestamp,

            actor,

            description:
                normalizedReason,

            previousStatus:
                donation.status,

            newStatus:
                updatedDonation.status,

            quantityChange: {

                quantity,

                previousAvailable:
                    donation.quantities.available,

                newAvailable:
                    updatedDonation.quantities.available,

            },

            references: {

                allocationId:
                    allocation.id,

                requestId:
                    allocation.requestId,

            },

        });


        return {

            allocation:
                updatedAllocation,

            donationState: {

                donationId:
                    updatedDonation.id,

                status:
                    updatedDonation.status,

                quantities:
                    updatedDonation.quantities,

                version:
                    updatedDonation.version,

                updatedAt:
                    updatedDonation.updatedAt,

            },

            processedAt: timestamp,

        };

    }


    private resolveDonationStatus(
        donation: Donation,
        allocated: number,
        available: number,
        referenceTime: number,
    ): DonationStatus {

        if (isTerminalDonationStatus(
            donation.status,
        )) {

            return donation.status;

        }

        const deadlineReached =

            Date.parse(
                donation.pickup.window.endsAt,
            ) <= referenceTime ||

            getFoodTimeEligibility(

                donation.foodSafety.consumeBy,

                referenceTime,

            ) !== 'WITHIN_DECLARED_DEADLINE';

        if (deadlineReached) {

            // Automatic expiry reconciliation
            // is handled separately later.
            return donation.status;

        }

        if (allocated === 0) {

            return available > 0

                ? 'AVAILABLE'

                : 'CLOSED';

        }

        if (available === 0) {

            return 'FULLY_ALLOCATED';

        }

        return 'PARTIALLY_ALLOCATED';

    }


    private assertParticipant(
        user: AuthenticatedUser,
        allocation: FoodAllocation,
    ): void {

        const ownsDonation =

            user.role === 'DONOR' &&

            user.donorProfileId === allocation.donorId;

        const ownsNgoAllocation =

            user.role === 'NGO' &&

            user.ngoId === allocation.ngoId;

        if (

            user.status !== 'ACTIVE' ||

            !user.emailVerified ||

            (!ownsDonation && !ownsNgoAllocation)

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.RESOURCE_ACCESS_DENIED,

                'You are not an authorized allocation participant.',

                403,

            );

        }

    }


    private assertEligibleNgo(
        db: MockDatabase,
        user: AuthenticatedUser,
    ): void {

        if (user.role !== 'NGO') {

            return;

        }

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

            ngo.verificationStatus !== 'APPROVED' ||

            ngo.status !== 'ACTIVE'

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.NGO_NOT_VERIFIED,

                'An active verified NGO is required.',

                403,

            );

        }

    }

}