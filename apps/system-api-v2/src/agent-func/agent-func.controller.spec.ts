import { TestingModule } from '@nestjs/testing';
import { AgentFuncController } from 'src/agent-func/agent-func.controller';
import { createTestModule } from 'test/helpers/create-test-module';

describe('AgentFuncController', () => {
  let controller: AgentFuncController;

  beforeEach(async () => {
    const module: TestingModule = await createTestModule();

    controller = module.get<AgentFuncController>(AgentFuncController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new one', async () => {
      const item = await controller.create({
        agentId: 'static-id',
        funcId: 'static-id',
      });

      expect(item.id).toBeDefined();
    });
  });

  describe('update', () => {
    it('should update an existing one', async () => {
      const item = await controller.update('static-id', {
        funcId: 'static-id-2',
      });

      expect(item.id).toBeDefined();
      expect(item.funcId).toBe('static-id-2');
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
    let item;

    beforeAll(async () => {
      item = await controller.create({
        agentId: 'static-id',
        funcId: 'static-id',
      });
    });

    it('should delete an existing item', async () => {
      const { isDeleted } = await controller.remove(item.agentId, item.funcId);

      expect(isDeleted).toBe(true);
    });

    it('should change nothing if there is no record to delete', async () => {
      const { isDeleted: isDeletedForWrongAgentId } = await controller.remove(
        'wrong-id-to-delete',
        'static-id'
      );
      const { isDeleted: isDeletedForWrongFuncId } = await controller.remove(
        'static-id',
        'wrong-id-to-delete'
      );

      expect(isDeletedForWrongAgentId).toBe(false);
      expect(isDeletedForWrongFuncId).toBe(false);
    });
  });
});
