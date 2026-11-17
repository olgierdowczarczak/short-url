import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import type { AuthUser } from '../auth/types/auth-user.js';
import type { User } from './user.entity.js';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: {
    findById: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    usersService = {
      findById: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [{ provide: UsersService, useValue: usersService }],
      controllers: [UsersController],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  describe('findMe', () => {
    const id = 1;
    const email = 'example@example.com';
    const authUser: AuthUser = { id, email };
    const dbUser: User = {
      id,
      email,
      passwordHash: '$argon2id$hash',
      createdAt: new Date('2026-01-01T00:00:00Z'),
    };

    it('should return the authenticated user from the database', async () => {
      usersService.findById.mockResolvedValueOnce(dbUser);

      const result = await controller.findMe(authUser);

      expect(result).toBe(dbUser);
      expect(usersService.findById).toHaveBeenCalledExactlyOnceWith(id);
    });

    it('should throw UnauthorizedException when user no longer exists', async () => {
      usersService.findById.mockResolvedValueOnce(null);

      const result = await controller.findMe(authUser).catch((error) => error);

      expect(result).toBeInstanceOf(UnauthorizedException);
    });
  });
});
