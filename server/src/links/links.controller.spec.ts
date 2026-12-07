import { Test, TestingModule } from '@nestjs/testing';
import { LinksController } from './links.controller.js';
import { LinksService } from './links.service.js';
import { CreateLinkDto } from './dto/create-link.dto.js';
import type { AuthUser } from '../auth/types/auth-user.js';
import { buildLink, links } from './testing/link.fixtures.js';

describe('LinksController', () => {
  const user: AuthUser = { id: 1, email: 'test@test.com' };
  let controller: LinksController;
  let linksService: {
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
    findByCode: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    linksService = {
      create: vi.fn(),
      findAll: vi.fn(),
      findByCode: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [{ provide: LinksService, useValue: linksService }],
      controllers: [LinksController],
    }).compile();

    controller = module.get<LinksController>(LinksController);
  });

  describe('create', () => {
    const url = 'https://example.com';
    const createdLink = buildLink({ url });

    it('should create the link on behalf of the authenticated user', async () => {
      const dto: CreateLinkDto = { url };
      linksService.create.mockResolvedValue(createdLink);

      const result = await controller.create(dto, user);

      expect(result).toBe(createdLink);
      expect(linksService.create).toHaveBeenCalledExactlyOnceWith(dto, user.id);
    });
  });

  describe('findAll', () => {
    it('should return links of the authenticated user', async () => {
      linksService.findAll.mockResolvedValue(links);

      const result = await controller.findAll(user);

      expect(result).toBe(links);
      expect(linksService.findAll).toHaveBeenCalledExactlyOnceWith(user.id);
    });
  });

  describe('findOne', () => {
    it("should return the authenticated user's link with the given code", async () => {
      const code = 'qwertyui';
      linksService.findByCode.mockResolvedValue(links[0]);

      const result = await controller.findOne(code, user);

      expect(result).toBe(links[0]);
      expect(linksService.findByCode).toHaveBeenCalledExactlyOnceWith(
        code,
        user.id,
      );
    });
  });
});
