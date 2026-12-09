/**
 * FoodBridge Food Category Models
 *
 * Task: FE-005.05
 *
 * Defines food categories, dietary
 * classifications and packaging types.
 */


/**
 * Supported food categories.
 */
export const FOOD_CATEGORIES = {

    COOKED_MEALS:
        'COOKED_MEALS',

    RAW_INGREDIENTS:
        'RAW_INGREDIENTS',

    FRUITS_AND_VEGETABLES:
        'FRUITS_AND_VEGETABLES',

    BAKERY_PRODUCTS:
        'BAKERY_PRODUCTS',

    PACKAGED_FOOD:
        'PACKAGED_FOOD',

    DAIRY_PRODUCTS:
        'DAIRY_PRODUCTS',

    BEVERAGES:
        'BEVERAGES',

    GRAINS_AND_PULSES:
        'GRAINS_AND_PULSES',

    SNACKS:
        'SNACKS',

    OTHER:
        'OTHER',

} as const;


export type FoodCategory =
    typeof FOOD_CATEGORIES[
    keyof typeof FOOD_CATEGORIES
    ];


/**
 * Human-readable food category labels.
 */
export const FOOD_CATEGORY_LABELS:
    Readonly<Record<FoodCategory, string>> = {

    COOKED_MEALS:
        'Cooked Meals',

    RAW_INGREDIENTS:
        'Raw Ingredients',

    FRUITS_AND_VEGETABLES:
        'Fruits and Vegetables',

    BAKERY_PRODUCTS:
        'Bakery Products',

    PACKAGED_FOOD:
        'Packaged Food',

    DAIRY_PRODUCTS:
        'Dairy Products',

    BEVERAGES:
        'Beverages',

    GRAINS_AND_PULSES:
        'Grains and Pulses',

    SNACKS:
        'Snacks',

    OTHER:
        'Other',

};


/**
 * Food dietary classifications.
 */
export const DIETARY_TYPES = {

    VEGETARIAN:
        'VEGETARIAN',

    NON_VEGETARIAN:
        'NON_VEGETARIAN',

    VEGAN:
        'VEGAN',

    MIXED:
        'MIXED',

    UNKNOWN:
        'UNKNOWN',

} as const;


export type DietaryType =
    typeof DIETARY_TYPES[
    keyof typeof DIETARY_TYPES
    ];


/**
 * Human-readable dietary labels.
 */
export const DIETARY_TYPE_LABELS:
    Readonly<Record<DietaryType, string>> = {

    VEGETARIAN:
        'Vegetarian',

    NON_VEGETARIAN:
        'Non-Vegetarian',

    VEGAN:
        'Vegan',

    MIXED:
        'Mixed',

    UNKNOWN:
        'Not Specified',

};


/**
 * Supported food packaging types.
 */
export const PACKAGING_TYPES = {

    SEALED_PACKAGING:
        'SEALED_PACKAGING',

    FOOD_GRADE_CONTAINER:
        'FOOD_GRADE_CONTAINER',

    INDIVIDUAL_PACKETS:
        'INDIVIDUAL_PACKETS',

    BULK_CONTAINER:
        'BULK_CONTAINER',

    ORIGINAL_PACKAGING:
        'ORIGINAL_PACKAGING',

    UNPACKAGED:
        'UNPACKAGED',

    OTHER:
        'OTHER',

} as const;


export type PackagingType =
    typeof PACKAGING_TYPES[
    keyof typeof PACKAGING_TYPES
    ];


/**
 * Common food allergen declarations.
 *
 * This list is not exhaustive.
 */
export const FOOD_ALLERGENS = {

    MILK:
        'MILK',

    EGGS:
        'EGGS',

    PEANUTS:
        'PEANUTS',

    TREE_NUTS:
        'TREE_NUTS',

    WHEAT:
        'WHEAT',

    SOY:
        'SOY',

    FISH:
        'FISH',

    SHELLFISH:
        'SHELLFISH',

    SESAME:
        'SESAME',

    OTHER:
        'OTHER',

} as const;


export type FoodAllergen =
    typeof FOOD_ALLERGENS[
    keyof typeof FOOD_ALLERGENS
    ];


/**
 * Allergen information availability.
 */
export type AllergenInformationStatus =

    | 'DECLARED'

    | 'NONE_KNOWN'

    | 'UNKNOWN';


/**
 * Donor-declared allergen information.
 */
export interface AllergenInformation {

    readonly status:
    AllergenInformationStatus;

    readonly allergens:
    readonly FoodAllergen[];

    readonly additionalInformation?: string;

    readonly crossContactPossible?: boolean;

}


/**
 * Descriptive food information.
 */
export interface FoodInformation {

    readonly category: FoodCategory;

    readonly dietaryType: DietaryType;

    readonly packagingType: PackagingType;

    readonly foodItems: readonly string[];

    readonly allergenInformation:
    AllergenInformation;

}