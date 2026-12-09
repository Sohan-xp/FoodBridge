/**
 * FoodBridge Receipt and Inventory Seeds
 *
 * Task: FE-005.08
 */

import type {
    FoodReceipt,
    FoodReceiptInventory,
    Pickup,
} from '../../core/models';

import {
    seedEntity,
    seedTime,
    seedQuantity,
    requireSeed,
} from './seed-utils';

import type {
    SeedContext,
} from './seed-utils';


export interface ReceiptSeedResult {

    receipts: FoodReceipt[];

    receiptInventories: FoodReceiptInventory[];

}


export function createReceiptSeeds(
    context: SeedContext,
    pickups: readonly Pickup[],
): ReceiptSeedResult {

    const pickup = requireSeed(
        pickups,
        'PKP-002',
    );

    const q = (value: number) =>
        seedQuantity(value, 'PACKET');


    const receipt: FoodReceipt = {

        ...seedEntity(
            context,
            'RCP-001',
            -1500,
        ),

        pickupId: pickup.id,

        allocationId: pickup.allocationId,

        donationId: pickup.donationId,

        ngoId: pickup.ngoId,

        receivedBy: 'USR-004',

        receivedAt: seedTime(
            context,
            -1500,
        ),

        consumeBy: pickup.donation.consumeBy,

        status: 'PARTIALLY_ACCEPTED',

        quantities: {

            handedOver: q(50),

            received: q(50),

            usable: q(45),

            rejected: q(5),

            missing: q(0),

        },

        remarks:
            '45 packets accepted for distribution.',

        rejectionReason:
            'Five packets had damaged packaging.',

        evidence: [],

    };


    const inventory: FoodReceiptInventory = {

        ...seedEntity(
            context,
            'INV-STOCK-001',
            -1500,
            -1320,
            4,
        ),

        receiptId: receipt.id,

        ngoId: receipt.ngoId,

        consumeBy: receipt.consumeBy,

        quantities: {

            usable: q(45),

            available: q(0),

            reserved: q(0),

            distributed: q(45),

            unavailable: q(0),

        },

    };


    return {

        receipts: [receipt],

        receiptInventories: [inventory],

    };

}