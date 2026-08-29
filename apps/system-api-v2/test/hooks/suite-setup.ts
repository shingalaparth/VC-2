import { config } from 'dotenv';
import { join } from 'path';

beforeAll(async () => {
  config({ path: join(__dirname, '../../.env.test') });
});

afterAll(() => {});
