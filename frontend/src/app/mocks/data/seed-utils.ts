/**
 * FoodBridge Mock Seed Utilities
 *
 * Task: FE-005.08
 */

import type {
    EntityId,
    IsoDateTimeString,
    MeasurementUnit,
    Quantity,
    VersionedBaseEntity,
    AuditActor,
    Address,
    GeocodedLocation,
    TimeWindow,
} from '../../core/models';


export interface SeedContext {

    readonly now: number;

}


export function createSeedContext(
    now: number = Date.now(),
): SeedContext {

    if (!Number.isFinite(now)) {

        throw new RangeError(
            'Invalid seed reference time.',
        );

    }

    return { now };

}


/**
 * Returns an ISO timestamp relative
 * to the database reference time.
 */
export function seedTime(
    context: SeedContext,
    offsetMinutes: number = 0,
): IsoDateTimeString {

    return new Date(

        context.now + offsetMinutes * 60_000,

    ).toISOString();

}


export function seedEntity(
    context: SeedContext,
    id: EntityId,
    createdOffset: number = -1440,
    updatedOffset: number = createdOffset,
    version: number = 1,
): VersionedBaseEntity {

    return {

        id,

        version,

        createdAt: seedTime(
            context,
            createdOffset,
        ),

        updatedAt: seedTime(
            context,
            updatedOffset,
        ),

    };

}


export function seedQuantity(
    value: number,
    unit: MeasurementUnit = 'PORTION',
): Quantity {

    return {

        value,

        unit,

    };

}


export function seedWindow(
    context: SeedContext,
    startOffset: number,
    endOffset: number,
): TimeWindow {

    if (endOffset <= startOffset) {

        throw new RangeError(
            'Invalid seed time window.',
        );

    }

    return {

        startsAt: seedTime(
            context,
            startOffset,
        ),

        endsAt: seedTime(
            context,
            endOffset,
        ),

        timeZone: 'Asia/Kolkata',

    };

}


export function seedUserActor(
    userId: EntityId,
    displayName: string,
): AuditActor {

    return {

        type: 'USER',

        userId,

        displayName,

    };

}


export const SEED_SYSTEM_ACTOR: AuditActor = {

    type: 'SYSTEM',

};


export function seedAddress(
    locality: string,
    postalCode: string = '700001',
): Address {

    return {

        addressLine1: 'Demo Facility',

        locality,

        city: 'Kolkata',

        district: 'Kolkata',

        state: 'West Bengal',

        postalCode,

        countryCode: 'IN',

    };

}


export function seedLocation(
    name: string,
    locality: string,
    latitude: number,
    longitude: number,
    postalCode: string = '700001',
): GeocodedLocation {

    return {

        name,

        address: seedAddress(
            locality,
            postalCode,
        ),

        coordinates: {

            latitude,

            longitude,

        },

    };

}


/**
 * Finds a required related seed record.
 *
 * Fails immediately if a seed relationship
 * references a nonexistent resource.
 */
export function requireSeed<T extends {
    readonly id: EntityId;
}>(
    records: readonly T[],
    id: EntityId,
): T {

    const record = records.find(
        item => item.id === id,
    );

    if (!record) {

        throw new Error(
            `Missing seed record: ${id}`,
        );

    }

    return record;

}