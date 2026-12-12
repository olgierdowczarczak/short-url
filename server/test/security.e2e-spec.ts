import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupSecurity } from '../src/config/security.config.js';
import { setupSwagger } from '../src/config/swagger.config.js';

describe('Security (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    setupSecurity(app);
    setupSwagger(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each(['/docs', '/health'])(
    'should set security headers on %s',
    async (path) => {
      const response = await request(app.getHttpServer()).get(path);

      expect(response.headers['x-content-type-options']).toBe('nosniff');
    },
  );

  it('should not send CORS headers for cross-origin requests', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .set('Origin', 'https://evil.example');

    expect(response.headers).not.toHaveProperty('access-control-allow-origin');
  });
});
