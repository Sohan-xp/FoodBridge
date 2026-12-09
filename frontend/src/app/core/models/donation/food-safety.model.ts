/**
 * FoodBridge Food Safety Models
 *
 * Task: FE-005.05
 *
 * Defines donor-declared food safety
 * information and storage requirements.
 */

import type {
    IsoDateString,
    IsoDateTimeString,
} from '../common';


import {
    isValidDateTime,
} from '../common/date-time.model';


/**
 * Food storage conditions.
 */
export const STORAGE_CONDITIONS = {

    AMBIENT:
        'AMBIENT',

    REFRIGERATED:
        'REFRIGERATED',

    FROZEN:
        'FROZEN',

    HOT_HELD:
        'HOT_HELD',

    OTHER:
        'OTHER',

    UNKNOWN:
        'UNKNOWN',

} as const;


export type StorageCondition =
    typeof STORAGE_CONDITIONS[
    keyof typeof STORAGE_CONDITIONS
    ];


/**
 * Human-readable storage labels.
 */
export const STORAGE_CONDITION_LABELS:
    Readonly<Record<StorageCondition, string>> = {

    AMBIENT:
        'Ambient Storage',

    REFRIGERATED:
        'Refrigerated',

    FROZEN:
        'Frozen',

    HOT_HELD:
        'Hot Held',

    OTHER:
        'Other',

    UNKNOWN:
        'Unknown',

};


/**
 * Donor-declared food condition.
 *
 * This is not an independent inspection result.
 */
export const DECLARED_FOOD_CONDITIONS = {

    ACCEPTABLE:
        'ACCEPTABLE',

    DAMAGED_PACKAGING:
        'DAMAGED_PACKAGING',

    QUALITY_CONCERN:
        'QUALITY_CONCERN',

    UNKNOWN:
        'UNKNOWN',

} as const;


export type DeclaredFoodCondition =
    typeof DECLARED_FOOD_CONDITIONS[
    keyof typeof DECLARED_FOOD_CONDITIONS
    ];


/**
 * Donor-declared food safety information.
 */
export interface FoodSafetyInformation {

    readonly preparedAt?: IsoDateTimeString;

    readonly packedAt?: IsoDateTimeString;

    readonly manufacturedOn?: IsoDateString;

    readonly bestBeforeDate?: IsoDateString;

    readonly consumeBy: IsoDateTimeString;

    readonly storageCondition: StorageCondition;

    readonly declaredCondition:
    DeclaredFoodCondition;

    readonly requiresTemperatureControl: boolean;

    readonly declaredTemperatureCelsius?: number;

    readonly temperatureRecordedAt?:
    IsoDateTimeString;

    readonly storageInstructions?: string;

    readonly handlingInstructions?: string;

    readonly packagingIntact?: boolean;

    readonly donorSafetyDeclarationAccepted:
    boolean;

}


/**
 * Food safety time eligibility states.
 *
 * These states only describe the declared
 * consumption deadline.
 */
export type FoodTimeEligibility =

    | 'WITHIN_DECLARED_DEADLINE'

    | 'DEADLINE_REACHED'

    | 'INVALID_DEADLINE';


/**
 * Checks the donor-declared deadline.
 *
 * This helper does not certify food safety.
 */
export function getFoodTimeEligibility(

    consumeBy: IsoDateTimeString,

    referenceTime: number = Date.now(),

): FoodTimeEligibility {

    if (

        !isValidDateTime(consumeBy) ||

        !Number.isFinite(referenceTime)

    ) {

        return 'INVALID_DEADLINE';

    }

    return Date.parse(consumeBy) > referenceTime

        ? 'WITHIN_DECLARED_DEADLINE'

        : 'DEADLINE_REACHED';

}


/**
 * Returns the remaining time until the
 * declared consumption deadline.
 */
export function getRemainingFoodMinutes(

    consumeBy: IsoDateTimeString,

    referenceTime: number = Date.now(),

): number {

    if (

        !isValidDateTime(consumeBy) ||

        !Number.isFinite(referenceTime)

    ) {

        return 0;

    }

    return Math.max(

        0,

        Math.floor(

            (Date.parse(consumeBy) - referenceTime)

            / 60_000,

        ),

    );

}