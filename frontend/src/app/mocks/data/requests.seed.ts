/**
 * FoodBridge Food Request Seed Data
 *
 * Task: FE-005.08
 */

import type {
    Donation,
    FoodRequest,
    FoodRequestStatus,
    NgoOrganization,
    RequestedDonationReference,
} from '../../core/models';

import {
    seedEntity,
    seedQuantity,
    seedTime,
    seedUserActor,
    requireSeed,
} from './seed-utils';

import type {
    SeedContext,
} from './seed-utils';

import {
    toSeedNgoSummary,
} from './organizations.seed';


export function toRequestedDonationReference(
    donation: Donation,
): RequestedDonationReference {

    return {

        id: donation.id,

        title: donation.title,

        category: donation.food.category,

        dietaryType: donation.food.dietaryType,

        consumeBy: donation.foodSafety.consumeBy,

        pickupWindow: donation.pickup.window,

    };

}


export function createRequestSeeds(
    context: SeedContext,
    donations: readonly Donation[],
    ngos: readonly NgoOrganization[],
): FoodRequest[] {

    function createRequest(
        id: string,
        donationId: string,
        ngoId: string,
        quantity: number,
        status: FoodRequestStatus,
        requestedOffset: number,
        updatedOffset: number,
        expiryOffset: number,
        extra: Partial<FoodRequest> = {},
    ): FoodRequest {

        const donation = requireSeed(
            donations,
            donationId,
        );

        const ngo = requireSeed(ngos, ngoId);

        return {

            ...seedEntity(
                context,
                id,
                requestedOffset,
                updatedOffset,
                status === 'PENDING' ? 1 : 2,
            ),

            donationId,

            donation:
                toRequestedDonationReference(donation),

            donorId: donation.donorId,

            donor: donation.donor,

            ngoId,

            ngo: toSeedNgoSummary(ngo),

            requestedBy: ngo.ownerUserId,

            requestedQuantity: seedQuantity(
                quantity,
                donation.quantities.total.unit,
            ),

            approvedQuantity: null,

            status,

            message:
                'Request for community food distribution.',

            intendedUse:
                'Community food assistance programme.',

            preferredPickupWindow:
                donation.pickup.window,

            requestedAt: seedTime(
                context,
                requestedOffset,
            ),

            expiresAt: seedTime(
                context,
                expiryOffset,
            ),

            ...extra,

        };

    }

    const kitchenActor = seedUserActor(
        'USR-002',
        'Community Kitchen Manager',
    );

    return [

        createRequest(
            'REQ-001',
            'DON-001',
            'NGO-001',
            70,
            'PARTIALLY_APPROVED',
            -100,
            -60,
            10,
            {

                approvedQuantity: seedQuantity(60),

                allocationId: 'ALC-001',

                decision: {

                    type: 'PARTIALLY_APPROVED',

                    approvedQuantity:
                        seedQuantity(60),

                    decidedAt:
                        seedTime(context, -60),

                    decidedBy: kitchenActor,

                    remarks:
                        '60 portions approved for this request.',

                },

            },
        ),

        createRequest(
            'REQ-002',
            'DON-001',
            'NGO-002',
            40,
            'PENDING',
            -30,
            -30,
            60,
        ),

        createRequest(
            'REQ-003',
            'DON-002',
            'NGO-001',
            10,
            'REJECTED',
            -60,
            -40,
            120,
            {

                decision: {

                    type: 'REJECTED',

                    decidedAt:
                        seedTime(context, -40),

                    decidedBy: seedUserActor(
                        'USR-003',
                        'Individual Food Donor',
                    ),

                    reason:
                        'Requested collection could not be coordinated.',

                },

            },
        ),

        createRequest(
            'REQ-004',
            'DON-003',
            'NGO-001',
            50,
            'APPROVED',
            -1780,
            -1750,
            -1680,
            {

                approvedQuantity:
                    seedQuantity(50, 'PACKET'),

                allocationId: 'ALC-002',

                decision: {

                    type: 'APPROVED',

                    approvedQuantity:
                        seedQuantity(50, 'PACKET'),

                    decidedAt:
                        seedTime(context, -1750),

                    decidedBy: kitchenActor,

                },

            },
        ),

    ];

}