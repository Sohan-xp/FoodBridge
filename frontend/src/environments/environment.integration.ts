import type {
    AppEnvironment,
} from './environment.model';


export const environment: AppEnvironment = {

    production: false,

    environmentName: 'integration',

    appName: 'FoodBridge',

    appVersion: '0.1.0',

    apiBaseUrl: '/api/v1',

    useMockApi: false,

    enableDebugLogs: true,

    apiTimeout: 15000,

    features: {

        pwa: false,

        offlineDrafts: false,

        maps: false,

        notifications: false,

        analytics: false,

    },

};