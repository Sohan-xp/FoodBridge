/**
 * FoodBridge API URL Utilities
 *
 * Task: FE-005.12
 */


/**
 * Checks whether a URL belongs to
 * the configured FoodBridge API.
 *
 * This checks the protocol, origin
 * and complete API path boundary.
 */
export function isFoodBridgeApiUrl(
    requestUrl: string,
    apiBaseUrl: string,
    browserOrigin: string,
): boolean {

    try {

        const base = new URL(

            apiBaseUrl,

            browserOrigin,

        );

        const target = new URL(

            requestUrl,

            browserOrigin,

        );


        if (

            !['http:', 'https:'].includes(
                base.protocol,
            ) ||

            target.origin !== base.origin ||

            target.username !== '' ||

            target.password !== ''

        ) {

            return false;

        }


        const basePath =
            base.pathname.replace(/\/+$/, '');


        if (!basePath) {

            return false;

        }


        return (

            target.pathname === basePath ||

            target.pathname.startsWith(
                `${basePath}/`,
            )

        );

    } catch {

        return false;

    }

}


/**
 * Validates a relative API endpoint
 * before passing it to AppConfigService.
 *
 * Endpoint constants should contain paths
 * such as /auth/login or /donations/DON-001.
 */
export function normalizeApiEndpoint(
    endpoint: string,
): string {

    const value = endpoint.trim();


    if (

        !value ||

        value.startsWith('//') ||

        value.includes('\\') ||

        value.includes('?') ||

        value.includes('#') ||

        /^[a-z][a-z0-9+.-]*:/i.test(value)

    ) {

        throw new Error(
            'A relative FoodBridge API endpoint is required.',
        );

    }


    const segments = value
        .replace(/^\/+|\/+$/g, '')
        .split('/');


    for (const segment of segments) {

        let decoded: string;

        try {

            decoded = decodeURIComponent(
                segment,
            );

        } catch {

            throw new Error(
                'Invalid encoded API endpoint.',
            );

        }


        if (

            !decoded ||

            decoded === '.' ||

            decoded === '..' ||

            decoded.includes('/') ||

            decoded.includes('\\')

        ) {

            throw new Error(
                'Invalid API endpoint path segment.',
            );

        }

    }


    return `/${segments.join('/')}`;

}