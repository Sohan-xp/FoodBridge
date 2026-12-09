/**
 * FoodBridge Date and Time Models
 *
 * Task: FE-005.03
 *
 * Defines reusable time windows,
 * date filters and timestamp validation.
 */

import type {

    IsoDateString,

    IsoDateTimeString,

} from './base-entity.model';


/**
 * Date-only range.
 */
export interface DateRange {

    readonly startDate: IsoDateString;

    readonly endDate: IsoDateString;

}


/**
 * Absolute date-time range.
 */
export interface DateTimeRange {

    readonly startsAt: IsoDateTimeString;

    readonly endsAt: IsoDateTimeString;

}


/**
 * Reusable operational time window.
 */
export interface TimeWindow
    extends DateTimeRange {

    readonly timeZone?: string;

}


/**
 * Optional date range filters.
 */
export interface DateFilterParams {

    readonly fromDate?: IsoDateString;

    readonly toDate?: IsoDateString;

}


/**
 * FoodBridge default display timezone.
 */
export const DEFAULT_TIME_ZONE =
    'Asia/Kolkata';


/**
 * FoodBridge date formatting conventions.
 */
export const DATE_TIME_DEFAULTS = {

    LOCALE: 'en-IN',

    TIME_ZONE: DEFAULT_TIME_ZONE,

} as const;


/**
 * Returns the current UTC date-time.
 */
export function nowIso(): IsoDateTimeString {

    return new Date().toISOString();

}


/**
 * Validates that an absolute date-time
 * can be interpreted and contains
 * an explicit timezone.
 *
 * Full API schema validation remains
 * a separate responsibility.
 */
export function isValidDateTime(
    value: string,
): boolean {

    const hasTimeZone =
        /(?:Z|[+-]\d{2}:\d{2})$/i.test(value);

    const hasTime =
        value.includes('T');

    return (

        hasTime &&

        hasTimeZone &&

        Number.isFinite(Date.parse(value))

    );

}


/**
 * Validates the chronological order
 * of an absolute date-time range.
 */
export function isValidDateTimeRange(
    range: DateTimeRange,
): boolean {

    if (

        !isValidDateTime(range.startsAt) ||

        !isValidDateTime(range.endsAt)

    ) {

        return false;

    }

    return (

        Date.parse(range.startsAt) <

        Date.parse(range.endsAt)

    );

}


/**
 * Determines whether a deadline has expired.
 */
export function isExpired(
    deadline: IsoDateTimeString,
    referenceTime: IsoDateTimeString = nowIso(),
): boolean {

    if (

        !isValidDateTime(deadline) ||

        !isValidDateTime(referenceTime)

    ) {

        throw new RangeError(
            'Invalid deadline or reference timestamp.',
        );

    }

    return (

        Date.parse(deadline) <=

        Date.parse(referenceTime)

    );

}


/**
 * Calculates the duration of a valid
 * date-time range in minutes.
 */
export function getDurationMinutes(
    range: DateTimeRange,
): number {

    if (!isValidDateTimeRange(range)) {

        throw new RangeError(
            'Invalid date-time range.',
        );

    }

    const start = Date.parse(
        range.startsAt,
    );

    const end = Date.parse(
        range.endsAt,
    );

    return (end - start) / 60_000;

}