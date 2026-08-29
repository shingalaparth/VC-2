import { createTestModule } from 'test/helpers/create-test-module';

export async function createTestApp() {
  const module = await createTestModule();
  const app = module.createNestApplication();

  app.init();

  return app;
}
