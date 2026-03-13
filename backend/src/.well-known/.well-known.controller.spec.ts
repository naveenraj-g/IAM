import { Test, TestingModule } from '@nestjs/testing';
import { WellKnownController } from './.well-known.controller';
import { WellKnownService } from './.well-known.service';

describe('WellKnownController', () => {
  let controller: WellKnownController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WellKnownController],
      providers: [WellKnownService],
    }).compile();

    controller = module.get<WellKnownController>(WellKnownController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
