import { TestingModule } from '@nestjs/testing';
import { HttpMethod } from '@repo/shared';
import { LogController } from 'src/log/log.controller';
import { createTestModule } from 'test/helpers/create-test-module';

describe('LogController', () => {
  let controller: LogController;

  beforeEach(async () => {
    const module: TestingModule = await createTestModule();

    controller = module.get<LogController>(LogController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new one', async () => {
      const item = await controller.create({
        endpoint: 'https://new-third-end.co/test',
        method: HttpMethod.POST,
        status: 200,
        payload: { test: 'passed', new: true },
        response: { ok: true },
      });

      expect(item.id).toBeDefined();
      expect(item.endpoint).toBe('https://new-third-end.co/test');
    });
  });

  describe('get all', () => {
    it('should return an array of items', async () => {
      const items = await controller.getAll();

      expect(items?.length).toBeGreaterThan(0);
    });
  });

  describe('get one', () => {
    it('should return an item', async () => {
      const item = await controller.getById('static-id');

      expect(item.id).toBeDefined();
      expect(item.id).toBe('static-id');
    });

    it('should throw not found error', async () => {
      const item = await controller.getById('wrong-id');

      expect(item).toEqual({});
    });
  });

  describe('delete one by id', () => {
    it('should delete an existing item', async () => {
      const item = await controller.create({
        endpoint: 'https://new-third-end.co/test',
        method: HttpMethod.POST,
        status: 200,
        payload: { test: 'passed', new: true },
        response: { ok: true },
      });
      const { isDeleted } = await controller.remove(item.id);

      expect(isDeleted).toBe(true);
    });

    it('should change nothing if there is no record to delete', async () => {
      const { isDeleted } = await controller.remove('wrong-id-to-delete');

      expect(isDeleted).toBe(false);
    });
  });
});
