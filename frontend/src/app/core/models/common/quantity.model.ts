/**
 * FoodBridge Quantity Models
 *
 * Task: FE-005.03
 *
 * Defines standardized measurement units
 * and food quantity operations.
 */


/**
 * Supported food measurement units.
 */
export const MEASUREMENT_UNITS = {

    PORTION: 'PORTION',

    KILOGRAM: 'KILOGRAM',

    GRAM: 'GRAM',

    LITRE: 'LITRE',

    MILLILITRE: 'MILLILITRE',

    PIECE: 'PIECE',

    PACKET: 'PACKET',

    BOX: 'BOX',

} as const;


export type MeasurementUnit =
    typeof MEASUREMENT_UNITS[
    keyof typeof MEASUREMENT_UNITS
    ];


/**
 * Human-readable measurement labels.
 */
export const MEASUREMENT_UNIT_LABELS:
    Readonly<Record<MeasurementUnit, string>> = {

    PORTION: 'Portions',

    KILOGRAM: 'kg',

    GRAM: 'g',

    LITRE: 'L',

    MILLILITRE: 'mL',

    PIECE: 'Pieces',

    PACKET: 'Packets',

    BOX: 'Boxes',

};


/**
 * Standard quantity contract.
 */
export interface Quantity {

    readonly value: number;

    readonly unit: MeasurementUnit;

}


/**
 * Tracks donation quantity allocation.
 *
 * Values must use the same unit.
 */
export interface QuantitySummary {

    readonly total: Quantity;

    readonly allocated: Quantity;

    readonly available: Quantity;

}


/**
 * Units requiring whole-number quantities.
 */
const INTEGER_UNITS:
    readonly MeasurementUnit[] = [

        MEASUREMENT_UNITS.PORTION,

        MEASUREMENT_UNITS.PIECE,

        MEASUREMENT_UNITS.PACKET,

        MEASUREMENT_UNITS.BOX,

    ];


/**
 * Validates a non-negative quantity.
 *
 * Zero is valid for available or allocated
 * quantity summaries.
 */
export function isValidQuantity(
    quantity: Quantity,
): boolean {

    if (
        !Number.isFinite(quantity.value) ||
        quantity.value < 0
    ) {

        return false;

    }

    const validUnit = Object.values(
        MEASUREMENT_UNITS,
    ).includes(quantity.unit);

    if (!validUnit) {

        return false;

    }

    if (INTEGER_UNITS.includes(quantity.unit)) {

        return Number.isSafeInteger(quantity.value);

    }

    return true;

}


/**
 * Validates quantities for operations
 * that require a positive amount.
 */
export function isPositiveQuantity(
    quantity: Quantity,
): boolean {

    return (

        isValidQuantity(quantity) &&

        quantity.value > 0

    );

}


/**
 * Checks whether two quantities use
 * the same measurement unit.
 */
export function hasSameMeasurementUnit(
    first: Quantity,
    second: Quantity,
): boolean {

    return first.unit === second.unit;

}


/**
 * Converts a quantity into
 * a user-friendly display string.
 */
export function formatQuantity(
    quantity: Quantity,
): string {

    return (

        `${quantity.value} ` +

        MEASUREMENT_UNIT_LABELS[quantity.unit]

    );

}