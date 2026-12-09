/**
 * FoodBridge Donation Seed Data
 *
 * Task: FE-005.08
 */

import type {
    Donation,
    DonationActivityCounts,
    DonationQuantities,
    DonationStatus,
    DonorProfile,
    FoodCategory,
    MeasurementUnit,
} from '../../core/models';

import {
    seedEntity,
    seedQuantity,
    seedTime,
    seedWindow,
    seedLocation,
    requireSeed,
} from './seed-utils';

import type {
    SeedContext,
} from './seed-utils';

import {
    toSeedDonorSummary,
} from './organizations.seed';


interface DonationSeedOptions {

    id: string;

    donorId: string;

    title: string;

    category: FoodCategory;

    unit: MeasurementUnit;

    total: number;

    reserved?: number;

    collected?: number;

    unavailable?: number;

    status: DonationStatus;

    createdOffset: number;

    updatedOffset: number;

    pickupStart: number;

    pickupEnd: number;

    deadline: number;

    publishedOffset?: number;

    version?: number;

    activity?: Partial<DonationActivityCounts>;

}


function createQuantities(
    options: DonationSeedOptions,
): DonationQuantities {

    const reserved = options.reserved ?? 0;

    const collected = options.collected ?? 0;

    const unavailable = options.unavailable ?? 0;

    const available =
        options.total -
        reserved -
        collected -
        unavailable;

    if (available < 0) {

        throw new Error(
            `Invalid seed quantities: ${options.id}`,
        );

    }

    const q = (value: number) =>
        seedQuantity(value, options.unit);

    return {

        total: q(options.total),

        reserved: q(reserved),

        collected: q(collected),

        unavailable: q(unavailable),

        available: q(available),

        allocated: q(reserved + collected),

    };

}


export function createDonationSeeds(
    context: SeedContext,
    donors: readonly DonorProfile[],
): Donation[] {

    function createDonation(
        options: DonationSeedOptions,
    ): Donation {

        const donor = requireSeed(
            donors,
            options.donorId,
        );

        const location =
            donor.defaultPickupLocation ??
            seedLocation(
                'Demo Pickup Location',
                'Central Kolkata',
                22.5726,
                88.3639,
            );

        if (!location.coordinates) {

            throw new Error(
                'Seed pickup location requires coordinates.',
            );

        }

        return {

            ...seedEntity(
                context,
                options.id,
                options.createdOffset,
                options.updatedOffset,
                options.version ?? 1,
            ),

            donorId: donor.id,

            donor: toSeedDonorSummary(donor),

            title: options.title,

            description:
                'Fictional food donation for development testing.',

            food: {

                category: options.category,

                dietaryType: 'VEGETARIAN',

                packagingType: 'FOOD_GRADE_CONTAINER',

                foodItems: [options.title],

                allergenInformation: {

                    status: 'UNKNOWN',

                    allergens: [],

                },

            },

            foodSafety: {

                ...(options.category === 'COOKED_MEALS'
                    ? {
                        preparedAt: seedTime(
                            context,
                            options.createdOffset,
                        ),
                    }
                    : {}),

                consumeBy: seedTime(
                    context,
                    options.deadline,
                ),

                storageCondition:
                    options.category === 'COOKED_MEALS'
                        ? 'HOT_HELD'
                        : 'AMBIENT',

                declaredCondition: 'ACCEPTABLE',

                requiresTemperatureControl:
                    options.category === 'COOKED_MEALS',

                donorSafetyDeclarationAccepted:
                    options.status !== 'DRAFT',

            },

            quantities: createQuantities(options),

            pickup: {

                location: {

                    ...location,

                    coordinates: location.coordinates,

                },

                window: seedWindow(
                    context,
                    options.pickupStart,
                    options.pickupEnd,
                ),

                contactPerson: {

                    fullName: donor.displayName,

                    ...donor.contact,

                },

                requiresCollectorTransport: true,

            },

            status: options.status,

            attachments: [],

            activity: {

                totalRequests: 0,

                pendingRequests: 0,

                approvedRequests: 0,

                rejectedRequests: 0,

                totalAllocations: 0,

                activeAllocations: 0,

                totalPickups: 0,

                completedPickups: 0,

                ...options.activity,

            },

            ...(options.publishedOffset !== undefined
                ? {
                    publishedAt: seedTime(
                        context,
                        options.publishedOffset,
                    ),
                }
                : {}),

            ...(options.status === 'CLOSED'
                ? {
                    closedAt: seedTime(
                        context,
                        options.updatedOffset,
                    ),

                    closureReason:
                        'All food successfully allocated and collected.',
                }
                : {}),

        };

    }

    return [

        createDonation({

            id: 'DON-001',

            donorId: 'DNR-001',

            title: 'Community Kitchen Meals',

            category: 'COOKED_MEALS',

            unit: 'PORTION',

            total: 100,

            reserved: 60,

            status: 'PARTIALLY_ALLOCATED',

            createdOffset: -120,

            updatedOffset: -20,

            publishedOffset: -110,

            pickupStart: 10,

            pickupEnd: 90,

            deadline: 180,

            version: 4,

            activity: {

                totalRequests: 2,

                pendingRequests: 1,

                approvedRequests: 1,

                totalAllocations: 1,

                activeAllocations: 1,

                totalPickups: 1,

            },

        }),

        createDonation({

            id: 'DON-002',

            donorId: 'DNR-002',

            title: 'Fresh Mixed Vegetables',

            category: 'FRUITS_AND_VEGETABLES',

            unit: 'KILOGRAM',

            total: 30,

            status: 'AVAILABLE',

            createdOffset: -90,

            updatedOffset: -40,

            publishedOffset: -80,

            pickupStart: 0,

            pickupEnd: 240,

            deadline: 480,

            version: 2,

            activity: {

                totalRequests: 1,

                rejectedRequests: 1,

            },

        }),

        createDonation({

            id: 'DON-003',

            donorId: 'DNR-001',

            title: 'Packaged Bread',

            category: 'BAKERY_PRODUCTS',

            unit: 'PACKET',

            total: 50,

            collected: 50,

            status: 'CLOSED',

            createdOffset: -1800,

            updatedOffset: -1500,

            publishedOffset: -1790,

            pickupStart: -1680,

            pickupEnd: -1440,

            deadline: -1200,

            version: 5,

            activity: {

                totalRequests: 1,

                approvedRequests: 1,

                totalAllocations: 1,

                totalPickups: 1,

                completedPickups: 1,

            },

        }),

        createDonation({

            id: 'DON-004',

            donorId: 'DNR-001',

            title: 'Event Surplus Meals',

            category: 'COOKED_MEALS',

            unit: 'PORTION',

            total: 80,

            status: 'DRAFT',

            createdOffset: -15,

            updatedOffset: -15,

            pickupStart: 30,

            pickupEnd: 120,

            deadline: 210,

        }),

        createDonation({

            id: 'DON-005',

            donorId: 'DNR-002',

            title: 'Bakery Surplus',

            category: 'BAKERY_PRODUCTS',

            unit: 'PIECE',

            total: 25,

            unavailable: 25,

            status: 'EXPIRED',

            createdOffset: -1440,

            updatedOffset: -120,

            publishedOffset: -1430,

            pickupStart: -1200,

            pickupEnd: -180,

            deadline: -120,

            version: 3,

        }),

    ];

}