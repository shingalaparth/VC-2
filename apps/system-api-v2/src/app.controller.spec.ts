import { Test } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeAll(async () => {
    const app = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('constructor', () => {
    it('should be defined', () => {
      expect(appController).toBeDefined();
    });
  });

  describe('root route', () => {
    it('should be running', () => {
      expect(appController.checkAppIsRunning()).toBe('App is running');
    });
  });
});
