import { TestingModule } from '@nestjs/testing';
import { CallInfoController } from 'src/call-info/call-info.controller';
import { createTestModule } from 'test/helpers/create-test-module';

describe('CallInfoController', () => {
  let controller: CallInfoController;

  beforeEach(async () => {
    const module: TestingModule = await createTestModule();

    controller = module.get<CallInfoController>(CallInfoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new one', async () => {
      const item = await controller.create({
        callId: 'call-id-test',
        data: {
          newTest: true,
        },
      });

      expect(item.id).toBeDefined();
      expect(item?.data?.newTest).toBe(true);
      expect(item.callId).toBe('call-id-test');
    });
  });
});
