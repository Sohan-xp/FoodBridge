/**
 * FoodBridge Location Models
 *
 * Task: FE-005.03
 *
 * Defines geographic coordinates,
 * operational locations and proximity filters.
 */

import type {
    Address,
} from './address.model';


/**
 * Standard geographic coordinates.
 *
 * Latitude: -90 to 90
 * Longitude: -180 to 180
 */
export interface GeoCoordinates {

    readonly latitude: number;

    readonly longitude: number;

}


/**
 * Geographic position obtained
 * from a supported location source.
 */
export interface GeoPosition
    extends GeoCoordinates {

    readonly accuracyMeters?: number;

}


/**
 * FoodBridge operational location.
 */
export interface Location {

    readonly name?: string;

    readonly address: Address;

    readonly coordinates?: GeoCoordinates;

    readonly instructions?: string;

}


/**
 * Location information where coordinates
 * are required.
 */
export interface GeocodedLocation
    extends Location {

    readonly coordinates: GeoCoordinates;

}


/**
 * Distance information.
 *
 * Distances are stored in metres.
 */
export interface DistanceInfo {

    readonly distanceMeters: number;

    readonly estimatedTravelMinutes?: number;

}


/**
 * Nearby resource search parameters.
 */
export interface NearbySearchParams {

    readonly latitude: number;

    readonly longitude: number;

    readonly radiusKm: number;

}


/**
 * Nearby search configuration.
 */
export const LOCATION_DEFAULTS = {

    SEARCH_RADIUS_KM: 10,

    MIN_RADIUS_KM: 1,

    MAX_RADIUS_KM: 50,

} as const;


/**
 * Checks whether geographic coordinates
 * are valid.
 */
export function isValidCoordinates(
    coordinates: GeoCoordinates,
): boolean {

    const { latitude, longitude } = coordinates;

    return (

        Number.isFinite(latitude) &&

        Number.isFinite(longitude) &&

        latitude >= -90 &&

        latitude <= 90 &&

        longitude >= -180 &&

        longitude <= 180

    );

}


/**
 * Converts coordinates into GeoJSON
 * position order.
 *
 * GeoJSON uses longitude before latitude.
 */
export function toGeoJsonPosition(
    coordinates: GeoCoordinates,
): [number, number] {

    if (!isValidCoordinates(coordinates)) {

        throw new RangeError(
            'Invalid geographic coordinates.',
        );

    }

    return [

        coordinates.longitude,

        coordinates.latitude,

    ];

}