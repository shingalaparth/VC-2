module.exports = {
  // verbose: true,
  rootDir: '.',
  moduleFileExtensions: ['js', 'json', 'ts', 'jsx', 'tsx'],
  projects: [
    {
      roots: ['<rootDir>/apps', '<rootDir>/packages'],
      testEnvironment: 'node',
      displayName: 'system-api-v2',
      setupFilesAfterEnv: ['<rootDir>/apps/system-api-v2/test/hooks/suite-setup.ts'],
      globalSetup: '<rootDir>/apps/system-api-v2/test/hooks/global-setup.ts',
      globalTeardown: '<rootDir>/apps/system-api-v2/test/hooks/global-teardown.ts',
      modulePaths: [
        'node_modules',
        'apps/system-api-v2/node_modules',
        'packages/shared/node_modules',
      ],
      moduleDirectories: [
        'node_modules',
        'apps/system-api-v2/node_modules',
        'packages/shared/node_modules',
      ],
      testMatch: ['<rootDir>/apps/system-api-v2/src/**/*.spec.ts'],
      transform: {
        '^.+\\.(js|ts)$': [
          'ts-jest',
          {
            tsconfig: {
              allowJs: true,
              esModuleInterop: true,
              emitDecoratorMetadata: true,
              experimentalDecorators: true,
              paths: {
                'src/*': ['./apps/system-api-v2/src/*'],
                'test/*': ['./apps/system-api-v2/test/*'],
                '@shared/*': ['packages/shared/src/*'],
                '@repo/shared': ['packages/shared/src/index.ts'],
              },
            },
          },
        ],
      },
      moduleNameMapper: {
        '^src/(.*)$': ['<rootDir>/apps/system-api-v2/src/$1'],
        '^test/(.*)$': ['<rootDir>/apps/system-api-v2/test/$1'],
        '^@repo/shared': '<rootDir>/packages/shared/src/index.ts',
        '^@shared/(.*)$': '<rootDir>/packages/shared/src/$1',
      },
      coveragePathIgnorePatterns: [
        'node_modules',
        'apps/system-api-v2/node_modules',
        'packages/shared/node_modules',
      ],
    },
    {
      roots: ['<rootDir>/apps', '<rootDir>/packages'],
      testEnvironment: 'node',
      displayName: 'openai-services',
      // setupFilesAfterEnv: ['<rootDir>/apps/openai-services/test/hooks/suite-setup.ts'],
      // globalSetup: '<rootDir>/apps/openai-services/test/hooks/global-setup.ts',
      // globalTeardown: '<rootDir>/apps/openai-services/test/hooks/global-teardown.ts',
      modulePaths: [
        'node_modules',
        'apps/openai-services/node_modules',
        'packages/shared/node_modules',
      ],
      moduleDirectories: [
        'node_modules',
        'apps/openai-services/node_modules',
        'packages/shared/node_modules',
      ],
      testMatch: ['<rootDir>/apps/openai-services/**/*.spec.ts'],
      transform: {
        '^.+\\.(js|ts)$': [
          'ts-jest',
          {
            tsconfig: {
              allowJs: true,
              esModuleInterop: true,
            },
          },
        ],
      },
      coveragePathIgnorePatterns: [
        'node_modules',
        'apps/openai-services/node_modules',
        'packages/shared/node_modules',
      ],
    },
  ],
  coverageDirectory: './coverage',
  collectCoverageFrom: [
    'apps/system-api-v2/src/**/*.(controller|service|provider).(t)s',
    'apps/openai-services/src/**/.*.(t)s',
  ],
};

/**
 OPENAI_SERVICES old conf

 module.exports = {
  preset: 'ts-jest',
  roots: [
    "./tests"
  ],
  coveragePathIgnorePatterns: [
    "/node_modules/",
    "/tests/"
  ],
  collectCoverage: true,
  testEnvironment: 'node',
  testResultsProcessor: "jest-sonar-reporter",
  setupFiles: ['dotenv/config'],
};
 */
