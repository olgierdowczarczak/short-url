import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';

export const resetDatabase = async (app: INestApplication): Promise<void> => {
  await app.get(DataSource).query('TRUNCATE links, users RESTART IDENTITY');
};
