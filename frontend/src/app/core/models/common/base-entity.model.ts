/**
 * FoodBridge Base Entity Models
 *
 * Task: FE-005.03
 *
 * Defines reusable resource identifiers and
 * common persisted entity properties.
 */


/**
 * Unique identifier for a FoodBridge resource.
 *
 * String identifiers support UUIDs and
 * development mock identifiers.
 */
export type EntityId = string;


/**
 * ISO 8601 date-time string.
 *
 * Example:
 * 2026-12-08T10:30:00Z
 */
export type IsoDateTimeString = string;


/**
 * ISO calendar date.
 *
 * Format: YYYY-MM-DD
 */
export type IsoDateString = string;


/**
 * Base identity contract.
 */
export interface Identifiable {

    readonly id: EntityId;

}


/**
 * Standard creation and modification timestamps.
 */
export interface TimestampedEntity {

    readonly createdAt: IsoDateTimeString;

    readonly updatedAt: IsoDateTimeString;

}


/**
 * Optional entity revision information.
 *
 * Used for optimistic concurrency control
 * when supported by the backend.
 */
export interface VersionedEntity {

    readonly version: number;

}


/**
 * Standard base entity contract.
 */
export interface BaseEntity
    extends Identifiable,
    TimestampedEntity {

}


/**
 * Base entity with optimistic locking support.
 */
export interface VersionedBaseEntity
    extends BaseEntity,
    VersionedEntity {

}


/**
 * Minimal reusable resource reference.
 */
export interface EntityReference {

    readonly id: EntityId;

    readonly name: string;

}