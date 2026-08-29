import { TestingModule } from '@nestjs/testing';
import { LlmModel, LlmProvider } from '@repo/shared';
import { LlmController } from 'src/llm/llm.controller';
import { createTestModule } from 'test/helpers/create-test-module';

describe('LlmController', () => {
  let controller: LlmController;

  beforeEach(async () => {
    const module: TestingModule = await createTestModule();

    controller = module.get<LlmController>(LlmController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new one', async () => {
      const item = await controller.create({
        slug: 'new llm',
        parameters: {
          apiKey: 'apikey',
          frequencyPenalty: 10,
          maxTokens: 20,
          model: LlmModel.GPT_4,
          presencePenalty: 10,
          stream: false,
          temperature: 10,
          top: 2,
        },
        provider: LlmProvider.OPEN_AI,
        url: 'https:/thirdparty.co/test',
      });

      expect(item.id).toBeDefined();
      expect(item.slug).toBe('new llm');
    });
  });

  describe('update', () => {
    it('should update an existing one', async () => {
      const item = await controller.update('static-id', {
        slug: 'updated short name',
      });

      expect(item.id).toBeDefined();
      expect(item.slug).toBe('updated short name');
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
        slug: 'new llm',
        parameters: {
          apiKey: 'apikey',
          frequencyPenalty: 10,
          maxTokens: 20,
          model: LlmModel.GPT_4,
          presencePenalty: 10,
          stream: false,
          temperature: 10,
          top: 2,
        },
        provider: LlmProvider.OPEN_AI,
        url: 'https:/thirdparty.co/test',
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
