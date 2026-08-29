import { TestingModule } from '@nestjs/testing';
import { AudioEncoding, Language, SampleRate, SttModel } from '@repo/shared';
import { SttProvider } from '@repo/shared/dist/enums/stt-provider.enum';
import { SttController } from 'src/stt/stt.controller';
import { createTestModule } from 'test/helpers/create-test-module';

describe('SttController', () => {
  let controller: SttController;

  beforeEach(async () => {
    const module: TestingModule = await createTestModule();

    controller = module.get<SttController>(SttController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new one', async () => {
      const item = await controller.create({
        encoding: AudioEncoding.LINEAR_16,
        language: Language.EN,
        model: SttModel.NOVA_2,
        provider: SttProvider.DEEP_GRAM,
        sampleRate: SampleRate.SR_16000,
        slug: 'new stt',
      });

      expect(item.id).toBeDefined();
      expect(item.slug).toBe('new stt');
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
        encoding: AudioEncoding.LINEAR_16,
        language: Language.EN,
        model: SttModel.NOVA_2,
        provider: SttProvider.DEEP_GRAM,
        sampleRate: SampleRate.SR_16000,
        slug: 'new stt',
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
