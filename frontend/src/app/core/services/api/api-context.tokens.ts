/**
 * FoodBridge API Context Tokens
 *
 * Task: FE-005.12
 */

import {
    HttpContextToken,
} from '@angular/common/http';


/**
 * Prevents the authorization interceptor
 * from attaching the current access token.
 *
 * Used for login, refresh and other
 * unauthenticated API requests.
 */
export const API_SKIP_AUTH =
    new HttpContextToken<boolean>(
        () => false,
    );