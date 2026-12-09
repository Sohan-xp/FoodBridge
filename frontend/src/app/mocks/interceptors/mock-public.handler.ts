/**
 * FoodBridge Mock Public API Handler
 *
 * Task: FE-005.11
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import {
    API_ENDPOINTS,
} from '../../core/constants';

import {
    AppConfigService,
} from '../../core/config/app-config.service';

import {
    MockDatabaseService,
} from '../services';

import type {
    MockApiRequestContext,
    MockApiHandlerResult,
} from './mock-api.types';

import {
    mockApiResult,
} from './mock-api.types';

import {
    methodNotAllowed,
} from './mock-request.utils';


@Injectable({
    providedIn: 'root',
})
export class MockPublicHandler {

    private readonly config =
        inject(AppConfigService);

    private readonly database =
        inject(MockDatabaseService);


    handle(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        switch (context.path) {

            case API_ENDPOINTS.SYSTEM.HEALTH:

                if (context.method !== 'GET') {

                    return methodNotAllowed(['GET']);

                }

                this.database.validate();

                return mockApiResult({

                    status: 'UP',

                    mode: 'MOCK',

                    timestamp:
                        new Date().toISOString(),

                });


            case API_ENDPOINTS.SYSTEM.INFO:

                if (context.method !== 'GET') {

                    return methodNotAllowed(['GET']);

                }

                return mockApiResult({

                    appName:
                        this.config.appName,

                    appVersion:
                        this.config.appVersion,

                    environment:
                        this.config.environmentName,

                    mode: 'MOCK',

                });


            case API_ENDPOINTS.PUBLIC.STATISTICS:

                if (context.method !== 'GET') {

                    return methodNotAllowed(['GET']);

                }

                return this.getPublicStatistics();


            default:

                return undefined;

        }

    }


    private getPublicStatistics():
        MockApiHandlerResult {

        const donations =
            this.database.findAll('donations');

        const ngos =
            this.database.findAll('ngos');

        const distributions =
            this.database.findAll('distributions');

        const completed =
            distributions.filter(
                item => item.status === 'COMPLETED',
            );

        const peopleServed = completed.reduce(

            (total, item) =>

                total +

                (item.beneficiaries?.peopleServed ?? 0),

            0,

        );

        return mockApiResult({

            publishedDonations:
                donations.filter(
                    item => Boolean(item.publishedAt),
                ).length,

            verifiedNgos:
                ngos.filter(

                    item =>

                        item.verificationStatus ===
                        'APPROVED' &&

                        item.status === 'ACTIVE',

                ).length,

            completedDistributions:
                completed.length,

            recordedPeopleServed:
                peopleServed,

            demoData: true,

        });

    }

}