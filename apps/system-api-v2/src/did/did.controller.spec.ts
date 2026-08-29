import { TestingModule } from '@nestjs/testing';
import { DidType } from '@repo/shared';
import { createTestModule } from 'test/helpers/create-test-module';
import { DidController } from './did.controller';

describe('DidController', () => {
  let controller: DidController;

  beforeEach(async () => {
    const module: TestingModule = await createTestModule();

    controller = module.get<DidController>(DidController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new one', async () => {
      const item = await controller.create({
        didType: DidType.INBOUND,
        audioSocket: 'http://localhost:2424',
        didNumber: '123',
      });

      expect(item.id).toBeDefined();
      expect(item.didNumber).toBe('123');
    });
  });

  describe('update', () => {
    it('should update an existing one', async () => {
      const item = await controller.update('static-id', {
        didNumber: '10241025',
      });

      expect(item.id).toBeDefined();
      expect(item.didNumber).toBe('10241025');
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
        didType: DidType.INBOUND,
        audioSocket: 'http://localhost:2424',
        didNumber: '123',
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
