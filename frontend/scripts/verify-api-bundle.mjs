/**
 * FoodBridge API Bundle Verification
 *
 * Task: FE-005.14
 *
 * Usage:
 *
 * node scripts/verify-api-bundle.mjs development <output-directory>
 * node scripts/verify-api-bundle.mjs integration <output-directory>
 * node scripts/verify-api-bundle.mjs production <output-directory>
 *
 * Uses Angular/esbuild statistics and generated
 * file inspection to verify mock isolation.
 */

import {
    existsSync,
    readFileSync,
    readdirSync,
    statSync,
} from 'node:fs';

import {
    resolve,
    join,
    relative,
    extname,
} from 'node:path';


const SUPPORTED_ENVIRONMENTS = [

    'development',

    'integration',

    'production',

];


const MOCK_MARKERS = [

    {
        label: 'Demo password',
        value: 'FoodBridgeDemo@2026',
    },

    {
        label: 'Demo account email domain',
        value: '@foodbridge.example',
    },

    {
        label: 'Mock access token prefix',
        value: 'mock-at',
    },

    {
        label: 'Mock refresh token prefix',
        value: 'mock-rt',
    },

    {
        label: 'Mock authentication error',
        value: 'Mock authentication is disabled',
    },

    {
        label: 'Mock API handler error',
        value: 'Mock handler is not implemented',
    },

];


const INSPECTABLE_EXTENSIONS = new Set([

    '.js',

    '.mjs',

    '.cjs',

    '.json',

    '.map',

    '.html',

    '.css',

    '.txt',

    '.svg',

]);


function normalizePath(value) {

    return value

        .replace(/\\/g, '/')

        .toLowerCase();

}


function isMockSource(sourcePath) {

    const normalized =
        normalizePath(sourcePath);

    return /(?:^|\/)src\/app\/mocks(?:\/|$)/
        .test(normalized);

}


function isDevelopmentProvider(sourcePath) {

    return normalizePath(sourcePath)
        .endsWith(
            '/http.providers.development.ts',
        );

}


/**
 * Recursively reads generated output files.
 */
function collectFiles(directory) {

    const files = [];

    for (const entry of readdirSync(
        directory,
        { withFileTypes: true },
    )) {

        const fullPath =
            join(directory, entry.name);

        if (entry.isDirectory()) {

            files.push(
                ...collectFiles(fullPath),
            );

        } else if (entry.isFile()) {

            files.push(fullPath);

        }

    }

    return files;

}


/**
 * Angular builder versions may use
 * different names for the stats file.
 */
function findStatisticsFiles(files) {

    return files.filter(file => {

        const name =
            normalizePath(file)
                .split('/')
                .pop();

        return (

            name === 'stats.json' ||

            name === 'browser-stats.json'

        );

    });

}


/**
 * Reads actual input paths and output
 * contributions from esbuild statistics.
 */
function inspectStatistics(files) {

    const inputPaths = new Set();

    const outputInputPaths = new Set();

    for (const file of files) {

        const stats = JSON.parse(

            readFileSync(file, 'utf8'),

        );

        if (

            !stats.inputs ||

            typeof stats.inputs !== 'object' ||

            !stats.outputs ||

            typeof stats.outputs !== 'object' ||

            Object.keys(stats.outputs).length === 0

        ) {

            throw new Error(

                `Unrecognized build statistics format: ${file}`,

            );

        }


        for (const input of Object.keys(
            stats.inputs,
        )) {

            inputPaths.add(input);

        }


        for (const output of Object.values(
            stats.outputs,
        )) {

            for (const input of Object.keys(
                output.inputs ?? {},
            )) {

                outputInputPaths.add(input);

            }

        }

    }


    if (

        inputPaths.size === 0 ||

        outputInputPaths.size === 0

    ) {

        throw new Error(

            'Build statistics contain no verifiable source inputs.',

        );

    }


    const allInputs = [

        ...new Set([

            ...inputPaths,

            ...outputInputPaths,

        ]),

    ];


    return {

        totalInputs:
            allInputs.length,

        mockInputs:

            allInputs.filter(
                isMockSource,
            ),

        emittedMockInputs:

            [...outputInputPaths].filter(
                isMockSource,
            ),

        developmentProviderInputs:

            allInputs.filter(
                isDevelopmentProvider,
            ),

    };

}


/**
 * Scans generated text-based assets.
 *
 * Statistics files are excluded because
 * they are inspected separately.
 *
 * Marker values are never printed.
 */
function inspectGeneratedFiles(
    files,
    statisticsFiles,
    outputDirectory,
) {

    const findings = [];

    let inspectedFiles = 0;

    let javascriptFiles = 0;


    for (const file of files) {

        if (statisticsFiles.includes(file)) {

            continue;

        }


        const extension =
            extname(file).toLowerCase();

        if (!INSPECTABLE_EXTENSIONS.has(
            extension,
        )) {

            continue;

        }


        inspectedFiles++;


        if (

            extension === '.js' ||

            extension === '.mjs' ||

            extension === '.cjs'

        ) {

            javascriptFiles++;

        }


        const content =
            readFileSync(file, 'utf8');


        for (const marker of MOCK_MARKERS) {

            if (content.includes(
                marker.value,
            )) {

                findings.push({

                    file:
                        relative(
                            outputDirectory,
                            file,
                        ),

                    marker:
                        marker.label,

                });

            }

        }

    }


    if (javascriptFiles === 0) {

        throw new Error(

            'No generated JavaScript files were found.',

        );

    }


    return {

        inspectedFiles,

        javascriptFiles,

        findings,

    };

}


function verifyBundle(
    environment,
    outputDirectory,
) {

    if (!SUPPORTED_ENVIRONMENTS.includes(
        environment,
    )) {

        throw new Error(

            'Environment must be development, integration or production.',

        );

    }


    if (

        !existsSync(outputDirectory) ||

        !statSync(outputDirectory).isDirectory()

    ) {

        throw new Error(

            `Build output directory was not found: ${outputDirectory}`,

        );

    }


    const files =
        collectFiles(outputDirectory);

    const statisticsFiles =
        findStatisticsFiles(files);


    if (statisticsFiles.length === 0) {

        throw new Error(

            'Build statistics are missing. Run ng build with --stats-json.',

        );

    }


    const statistics =
        inspectStatistics(statisticsFiles);


    const generated =
        inspectGeneratedFiles(

            files,

            statisticsFiles,

            outputDirectory,

        );


    console.log('');

    console.log(
        'FoodBridge API Bundle Verification',
    );

    console.log(
        '----------------------------------',
    );

    console.log(
        `Environment: ${environment}`,
    );

    console.log(
        `Build inputs inspected: ${statistics.totalInputs}`,
    );

    console.log(
        `Mock source inputs: ${statistics.mockInputs.length}`,
    );

    console.log(
        `Emitted mock inputs: ${statistics.emittedMockInputs.length}`,
    );

    console.log(
        `Development provider inputs: ${statistics.developmentProviderInputs.length}`,
    );

    console.log(
        `Generated files inspected: ${generated.inspectedFiles}`,
    );

    console.log(
        `Mock marker findings: ${generated.findings.length}`,
    );


    const failures = [];


    if (environment === 'development') {

        /**
         * Development must actually contain
         * the working mock infrastructure.
         */
        if (
            statistics.emittedMockInputs.length === 0
        ) {

            failures.push(

                'Development bundle does not contain emitted mock infrastructure.',

            );

        }


        const hasMockInterceptor =
            statistics.emittedMockInputs.some(
                input => normalizePath(input)
                    .endsWith('/mock-api.interceptor.ts'),
            );

        if (!hasMockInterceptor) {

            failures.push(

                'Development mock API interceptor was not found in emitted inputs.',

            );

        }


        const hasMockDatabase =
            statistics.emittedMockInputs.some(
                input => normalizePath(input)
                    .endsWith('/mock-database.factory.ts'),
            );

        if (!hasMockDatabase) {

            failures.push(

                'Development mock database factory was not found in emitted inputs.',

            );

        }

    } else {

        /**
         * Integration and production must
         * contain no mock source dependencies.
         */
        if (statistics.mockInputs.length > 0) {

            failures.push(

                'Mock source files are present in the build dependency graph.',

            );

            for (const input of statistics.mockInputs) {

                console.error(

                    `[MOCK INPUT] ${input}`,

                );

            }

        }


        if (
            statistics.developmentProviderInputs.length > 0
        ) {

            failures.push(

                'Development HTTP providers are present in a non-development build.',

            );

        }


        if (generated.findings.length > 0) {

            failures.push(

                'Known mock-specific values were found in generated output.',

            );

            for (const finding of generated.findings) {

                console.error(

                    `[MOCK MARKER] ${finding.marker}: ${finding.file}`,

                );

            }

        }


        if (environment === 'production') {

            const sourceMaps =
                files.filter(file =>
                    extname(file).toLowerCase() === '.map',
                );

            if (sourceMaps.length > 0) {

                failures.push(

                    'Production output contains source map files.',

                );

            }

        }

    }


    if (failures.length > 0) {

        console.error('');

        for (const failure of failures) {

            console.error(
                `[FAIL] ${failure}`,
            );

        }

        console.error('');

        console.error(
            'Bundle verification failed.',
        );

        process.exitCode = 1;

        return;

    }


    console.log('');

    console.log(
        `[PASS] ${environment} API bundle verified.`,
    );

    console.log('');

    process.exitCode = 0;

}


try {

    const environment =
        process.argv[2];

    const outputArgument =
        process.argv[3];


    if (!environment || !outputArgument) {

        throw new Error(

            'Usage: node scripts/verify-api-bundle.mjs <environment> <output-directory>',

        );

    }


    verifyBundle(

        environment,

        resolve(outputArgument),

    );

} catch (error) {

    console.error('');

    console.error(

        '[FAIL] Bundle verification could not complete.',

    );

    console.error(

        error instanceof Error

            ? error.message

            : 'Unknown verification error.',

    );

    process.exitCode = 1;

}