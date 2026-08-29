import { TestingModule } from '@nestjs/testing';
import { Gender } from '@repo/shared';
import { AgentController } from 'src/agent/agent.controller';
import { createTestModule } from 'test/helpers/create-test-module';

describe('AgentController', () => {
  let controller: AgentController;

  beforeEach(async () => {
    const module: TestingModule = await createTestModule();

    controller = module.get<AgentController>(AgentController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new one', async () => {
      const item = await controller.create({
        agentName: 'first test agent',
        agentType: 'simple',
        didId: 'static-id',
        gender: Gender.MALE,
        context: 'some text as context',
        introLine: 'Hi, how can I help you today?',
        llmId: 'static-id',
        status: true,
        sttId: 'static-id',
        ttsId: 'static-id',
      });

      expect(item.id).toBeDefined();
      expect(item.agentType).toBe('simple');
    });
  });

  describe('clone', () => {
    it('should clone an existing agent with - (copy) name', async () => {
      const created = await controller.create({
        agentName: 'Original Agent',
        agentType: 'simple',
        didId: 'static-id',
        gender: Gender.MALE,
        context: 'original prompt context',
        introLine: 'Hello from original',
        llmId: 'static-id',
        status: true,
        sttId: 'static-id',
        ttsId: 'static-id',
      });

      const cloned = await controller.clone(created.id);

      expect(cloned.id).toBeDefined();
      expect(cloned.id).not.toBe(created.id);
      expect(cloned.agentName).toBe('Original Agent - (copy)');
      expect(cloned.context).toBe('original prompt context');
      expect(cloned.agentType).toBe('simple');
    });
  });

  describe('update', () => {
    it('should update an existing one', async () => {
      const item = await controller.update('static-id', {
        context: 'update context',
      });

      expect(item.id).toBeDefined();
      expect(item.context).toBe('update context');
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
        agentName: 'first test agent',
        agentType: 'simple',
        didId: 'static-id',
        gender: Gender.MALE,
        context: 'some text as context',
        introLine: 'Hi, how can I help you today?',
        llmId: 'static-id',
        status: true,
        sttId: 'static-id',
        ttsId: 'static-id',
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
