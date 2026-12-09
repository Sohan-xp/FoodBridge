/**
 * FoodBridge Allocation Seed Data
 *
 * Task: FE-005.08
 */

import type {
    FoodAllocation,
    FoodRequest,
} from '../../core/models';

import {
    seedEntity,
    seedQuantity,
    seedTime,
    requireSeed,
} from './seed-utils';

import type {
    SeedContext,
} from './seed-utils';


export function createAllocationSeeds(
    context: SeedContext,
    requests: readonly FoodRequest[],
): FoodAllocation[] {

    function createAllocation(
        id: string,
        requestId: string,
        completed: boolean,
        approvedOffset: number,
        updatedOffset: number,
        expiryOffset: number,
    ): FoodAllocation {

        const request = requireSeed(
            requests,
            requestId,
        );

        const approved = request.approvedQuantity;

        if (!approved || !request.decision) {

            throw new Error(
                `Request ${requestId} has no approval.`,
            );

        }

        if (request.decision.type === 'REJECTED') {

            throw new Error(
                'Cannot allocate a rejected request.',
            );

        }

        const zero = () =>
            seedQuantity(0, approved.unit);

        return {

            ...seedEntity(
                context,
                id,
                approvedOffset,
                updatedOffset,
                completed ? 4 : 2,
            ),

            requestId,

            donationId: request.donationId,

            donation: request.donation,

            donorId: request.donorId,

            donor: request.donor,

            ngoId: request.ngoId,

            ngo: request.ngo,

            status:
                completed ? 'COLLECTED' : 'RESERVED',

            quantities: {

                approved,

                reserved:
                    completed ? zero() : approved,

                collected:
                    completed ? approved : zero(),

                released: zero(),

                unavailable: zero(),

            },

            approvedBy: 'USR-002',

            approvedAt: seedTime(
                context,
                approvedOffset,
            ),

            reservationExpiresAt: seedTime(
                context,
                expiryOffset,
            ),

            pickupWindow:
                request.donation.pickupWindow,

            pickupProgress: {

                totalPickups: 1,

                activePickups:
                    completed ? 0 : 1,

                completedPickups:
                    completed ? 1 : 0,

                cancelledPickups: 0,

            },

            ...(completed ? {

                collectedAt:
                    seedTime(context, -1590),

            } : {}),

        };

    }

    return [

        createAllocation(
            'ALC-001',
            'REQ-001',
            false,
            -60,
            -20,
            90,
        ),

        createAllocation(
            'ALC-002',
            'REQ-004',
            true,
            -1750,
            -1500,
            -1440,
        ),

    ];

}