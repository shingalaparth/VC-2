import { TestingModule } from '@nestjs/testing';
import { FuncType } from '@repo/shared';
import { FuncController } from 'src/func/func.controller';
import { createTestModule } from 'test/helpers/create-test-module';

describe('FuncController', () => {
  let controller: FuncController;

  beforeEach(async () => {
    const module: TestingModule = await createTestModule();

    controller = module.get<FuncController>(FuncController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new one', async () => {
      const item = await controller.create({
        name: 'new func',
        description: 'simplifies the operation',
        mapping: false,
        parameter: {
          payload: 'active',
        },
        slug: 'simple func',
        type: FuncType.API,
        apiConfig: {
          path: 'https://path.io/path',
        },
      });

      expect(item.id).toBeDefined();
      expect(item.slug).toBe('simple func');
    });
  });

  describe('update', () => {
    it('should update an existing one', async () => {
      const item = await controller.update('static-id', {
        slug: 'update slug name for func',
        mapping: true,
      });

      expect(item.id).toBeDefined();
      expect(item.mapping).toBe(true);
      expect(item.slug).toBe('update slug name for func');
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

  describe('get by slug', () => {
    it('should return an item if slug is correct', async () => {
      const item = await controller.getBySlugName('BPF');

      expect(item.id).toBeDefined();
      expect(item.id).toBe('static-id-2');
    });

    it('should throw not found error', async () => {
      const item = await controller.getBySlugName('wrong-slug-name');

      expect(item).toEqual({});
    });
  });

  describe('delete one by id', () => {
    it('should delete an existing item', async () => {
      const item = await controller.create({
        name: 'new func',
        description: 'simplifies the operation',
        mapping: false,
        parameter: {
          payload: 'active',
        },
        slug: 'simple func',
        type: FuncType.API,
        apiConfig: {
          path: 'https://path.io/path',
        },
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
