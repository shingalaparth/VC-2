import { Test, TestingModule } from '@nestjs/testing';
import * as dotenv from 'dotenv';
import { join } from 'path';
import { ConfigService } from './config.service';

const originalEnv = { ...process.env };
// eslint-disable-next-line @typescript-eslint/no-var-requires
const packageJson = require('../../package.json');

async function getService(shouldLoadEnv: boolean = false) {
  if (shouldLoadEnv) {
    dotenv.config({ path: join(__dirname, '../../.env.test') });
  }

  const module: TestingModule = await Test.createTestingModule({
    providers: [ConfigService],
  }).compile();

  return module.get<ConfigService>(ConfigService);
}

describe('ConfigService', () => {
  let service: ConfigService;

  beforeAll(() => {
    process.env = originalEnv;
  });

  beforeEach(async () => {
    jest.resetModules();

    process.env = {
      ...originalEnv,
    };

    service = await getService();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('NODE_ENV', () => {
    it('should be test', () => {
      expect(service.env).toBe('test');
    });

    it('should be local', async () => {
      jest.resetModules();

      process.env = {
        ...originalEnv,
        NODE_ENV: 'local',
      };

      service = await getService();

      expect(service.env).toBe('local');
    });

    it('should be local (using default value from service)', async () => {
      jest.resetModules();

      process.env = {
        ...originalEnv,
        NODE_ENV: undefined,
      };

      service = await getService();

      expect(service.env).toBe('local');
    });
  });

  describe('APP_PORT', () => {
    it('should be 7022', () => {
      expect(service.server.port).toBe(7022);
    });

    it('should be 7023 (env loaded)', async () => {
      const envLoadedService: ConfigService = await getService(true);

      expect(envLoadedService.server.port).toBe(7023);
    });
  });

  describe('APP_HOSTNAME', () => {
    it('should be localhost', () => {
      expect(service.server.hostname).toBe('localhost');
    });

    it('should be 0.0.0.0', async () => {
      const envLoadedService: ConfigService = await getService(true);

      expect(envLoadedService.server.hostname).toBe('0.0.0.0');
    });
  });

  describe('APP_NAME', () => {
    it('should matched the name in package.json name field', () => {
      expect(service.app.name).toBe(packageJson.name);
    });

    it('should matched the name in .env', async () => {
      const envLoadedService: ConfigService = await getService(true);

      expect(envLoadedService.app.name).toBe('New System API');
    });
  });

  describe('APP_VERSION', () => {
    it('should matched the name in package.json version field', () => {
      expect(service.app.version).toBe(packageJson.version);
    });

    it('should matched the name in .env', async () => {
      const envLoadedService: ConfigService = await getService(true);

      expect(envLoadedService.app.version).toBe('0.0.0.5122024');
    });
  });

  describe('DATABASE', () => {
    it('default db type is mongodb', () => {
      expect(service.database.main.type).toBe('mongodb');
    });

    it('should matched the DB_TYPE in .env', async () => {
      const envLoadedService: ConfigService = await getService(true);

      expect(envLoadedService.database.main.type).toBe('mongodb');
    });

    it('default db host is localhost', () => {
      expect(service.database.main.host).toBe('localhost');
    });

    it('should matched the DB_HOST in .env', async () => {
      const envLoadedService: ConfigService = await getService(true);

      expect(envLoadedService.database.main.host).toBe('127.0.0.1');
    });

    it('default db port is 27017', () => {
      expect(service.database.main.port).toBe(27017);
    });

    it('should matched the DB_PORT in .env', async () => {
      const envLoadedService: ConfigService = await getService(true);

      expect(envLoadedService.database.main.port).toBe(27017);
    });

    it('default db name is main', () => {
      expect(service.database.main.name).toBe('main');
    });

    it('should matched the DB_NAME in .env', async () => {
      const envLoadedService: ConfigService = await getService(true);

      // MY_NEW_BRAND: Test database branding no longer uses the seller name.
      expect(envLoadedService.database.main.name).toBe('my-new-brand-test');
    });

    it('default db username is ""', () => {
      expect(service.database.main.username).toBe('');
    });

    it('should matched the DB_USERNAME in .env', async () => {
      const envLoadedService: ConfigService = await getService(true);

      expect(envLoadedService.database.main.username).toBe('');
    });

    it('default db password is ""', () => {
      expect(service.database.main.password).toBe('');
    });

    it('should matched the DB_PASSWORD in .env', async () => {
      const envLoadedService: ConfigService = await getService(true);

      expect(envLoadedService.database.main.password).toBe('');
    });
  });

  describe('SWAGGER', () => {
    it('default swagger root is docs', () => {
      expect(service.swagger.root).toBe('docs');
    });

    it('should matched the SWAGGER_ROOT in .env', async () => {
      const envLoadedService: ConfigService = await getService(true);

      expect(envLoadedService.swagger.root).toBe('docs-test');
    });
  });
});
