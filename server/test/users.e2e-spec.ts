import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ThrottlerGuard } from '@nestjs/throttler';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { Repository } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { User } from '../src/users/user.entity.js';
import { getAccessToken } from './helpers/auth.js';
import { resetDatabase } from './helpers/database.js';

describe('Users (e2e)', () => {
  let app: INestApplication<App>;
  let usersRepository: Repository<User>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    usersRepository = app.get(getRepositoryToken(User));
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await resetDatabase(app);
  });

  describe('GET /api/users/me', () => {
    const email = 'test@test.com';
    const password = 'zaq1@WSX';

    it('should return user data when user provides correct token', async () => {
      const { accessToken: bearerToken } = await getAccessToken(
        app,
        email,
        password,
      );
      const response = await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', `Bearer ${bearerToken}`);

      expect(response.statusCode).toBe(HttpStatus.OK);
      expect(response.body).toEqual({
        id: expect.any(Number),
        email,
        createdAt: expect.any(String),
      });
    });

    it('should return 401 when token is not provided', async () => {
      const response = await request(app.getHttpServer()).get('/api/users/me');

      expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);
    });

    it('should return 401 when token belongs to deleted user', async () => {
      const { accessToken: bearerToken } = await getAccessToken(
        app,
        email,
        password,
      );
      await usersRepository.delete({ email });
      const response = await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', `Bearer ${bearerToken}`);

      expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);
    });
  });
});
