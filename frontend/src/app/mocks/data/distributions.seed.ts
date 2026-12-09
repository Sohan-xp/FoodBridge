/**
 * FoodBridge Distribution Seed Data
 *
 * Task: FE-005.08
 */

import type {
    Attachment,
    Distribution,
    DistributionEvidence,
    FoodReceipt,
    FoodReceiptInventory,
    NgoOrganization,
} from '../../core/models';

import {
    seedEntity,
    seedTime,
    seedWindow,
    seedQuantity,
    requireSeed,
} from './seed-utils';

import type {
    SeedContext,
} from './seed-utils';

import {
    toSeedNgoSummary,
} from './organizations.seed';


export function createDistributionAttachmentSeeds(
    context: SeedContext,
): Attachment[] {

    return [

        {
            id: 'ATT-DST-001',

            fileName:
                'demo-food-packages.webp',

            mimeType: 'image/webp',

            sizeBytes: 4096,

            category: 'DISTRIBUTION_EVIDENCE',

            status: 'AVAILABLE',

            uploadedAt:
                seedTime(context, -1385),

            uploadedBy: 'USR-004',

            description:
                'Fictional evidence metadata; no actual image.',

        },

    ];

}


export function createDistributionSeeds(
    context: SeedContext,
    receipts: readonly FoodReceipt[],
    inventories: readonly FoodReceiptInventory[],
    ngos: readonly NgoOrganization[],
    attachments: readonly Attachment[],
): Distribution[] {

    const receipt = requireSeed(
        receipts,
        'RCP-001',
    );

    const inventory = requireSeed(
        inventories,
        'INV-STOCK-001',
    );

    const ngo = requireSeed(
        ngos,
        receipt.ngoId,
    );


    /**
     * Validate the optional NGO delivery location
     * before using it in distribution records.
     */
    const deliveryLocation =
        ngo.defaultDeliveryLocation;

    if (!deliveryLocation) {

        throw new Error(
            'Missing distribution location.',
        );

    }

    const location: Distribution['location'] =
        deliveryLocation;


    const attachment = requireSeed(
        attachments,
        'ATT-DST-001',
    );


    const evidence: DistributionEvidence = {

        ...seedEntity(
            context,
            'EVD-001',
            -1385,
        ),

        distributionId: 'DST-001',

        type: 'FOOD_PACKAGES',

        attachment,

        uploadedBy: 'USR-004',

        capturedAt: seedTime(
            context,
            -1390,
        ),

        description:
            'Simulated non-identifying food package evidence.',

        visibility: 'RESTRICTED',

        privacyDeclaration: {

            containsIdentifiablePeople: false,

            containsPersonalInformation: false,

            privacyPolicyAccepted: true,

        },

        reviewStatus: 'PENDING',

    };


    function createDistribution(
        id: string,
        title: string,
        quantity: number,
        createdOffset: number,
        startOffset: number,
        completedOffset: number,
        evidenceItems:
            readonly DistributionEvidence[] = [],
    ): Distribution {

        const q = (value: number) =>
            seedQuantity(value, 'PACKET');

        return {

            ...seedEntity(
                context,
                id,
                createdOffset,
                completedOffset,
                4,
            ),

            receiptId: receipt.id,

            receiptInventoryId: inventory.id,

            pickupId: receipt.pickupId,

            allocationId: receipt.allocationId,

            donationId: receipt.donationId,

            ngoId: ngo.id,

            ngo: toSeedNgoSummary(ngo),

            title,

            description:
                'Historical fictional distribution operation.',

            method: 'FOOD_PACKETS',

            location,

            scheduledWindow: seedWindow(
                context,
                startOffset,
                completedOffset,
            ),

            consumeBy: receipt.consumeBy,

            quantities: {

                planned: q(quantity),

                outstanding: q(0),

                distributed: q(quantity),

                released: q(0),

                unavailable: q(0),

            },

            status: 'COMPLETED',

            beneficiaries: {

                peopleServed: quantity,

                countMethod: 'ACTUAL',

            },

            evidence: evidenceItems,

            organizedBy: ngo.ownerUserId,

            startedAt: seedTime(
                context,
                startOffset,
            ),

            completedAt: seedTime(
                context,
                completedOffset,
            ),

        };

    }


    return [

        createDistribution(
            'DST-001',
            'Community Food Packet Distribution',
            30,
            -1480,
            -1450,
            -1380,
            [evidence],
        ),

        createDistribution(
            'DST-002',
            'Community Centre Food Distribution',
            15,
            -1370,
            -1360,
            -1320,
        ),

    ];

}