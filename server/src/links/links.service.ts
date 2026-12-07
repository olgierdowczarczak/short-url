import { randomBytes } from 'node:crypto';
import { Repository } from 'typeorm';
import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  GoneException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Link } from './link.entity.js';
import { CreateLinkDto } from './dto/create-link.dto.js';
import { isUniqueViolation } from '../utils/is-unique-violation.js';

@Injectable()
export class LinksService {
  constructor(
    @InjectRepository(Link)
    private readonly linksRepository: Repository<Link>,
  ) {}

  private createLink(dto: CreateLinkDto, code: string, userId: number): Link {
    return this.linksRepository.create({
      code,
      url: dto.url,
      expiresAt: dto.expiresAt,
      userId,
    });
  }

  private async createLinkWithAlias(
    dto: CreateLinkDto,
    alias: string,
    userId: number,
  ): Promise<Link> {
    const link = this.createLink(dto, alias, userId);
    try {
      return await this.linksRepository.save(link);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(`Alias ${alias} is already taken`);
      } else {
        throw error;
      }
    }
  }

  private async createLinkWithCode(
    dto: CreateLinkDto,
    userId: number,
  ): Promise<Link> {
    for (let attempt = 0; attempt < 3; attempt++) {
      const link = this.createLink(
        dto,
        randomBytes(6).toString('base64url'),
        userId,
      );
      try {
        return await this.linksRepository.save(link);
      } catch (error) {
        if (isUniqueViolation(error)) {
          continue;
        }
        throw error;
      }
    }
    throw new InternalServerErrorException('Failed to create link');
  }

  async create(dto: CreateLinkDto, userId: number): Promise<Link> {
    if (dto.alias) {
      return await this.createLinkWithAlias(dto, dto.alias, userId);
    } else {
      return await this.createLinkWithCode(dto, userId);
    }
  }

  async findAll(userId: number): Promise<Link[]> {
    return this.linksRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findByCode(code: string, userId: number): Promise<Link> {
    const link = await this.linksRepository.findOneBy({ code, userId });
    if (!link) {
      throw new NotFoundException(`Link with code ${code} not found`);
    }
    return link;
  }

  private async incrementClicks(code: string): Promise<void> {
    await this.linksRepository.increment({ code }, 'clicks', 1);
  }

  async resolveRedirect(code: string): Promise<Link> {
    const link = await this.linksRepository.findOneBy({ code });
    if (!link) {
      throw new NotFoundException(`Link with code ${code} not found`);
    }
    if (link.expiresAt && link.expiresAt <= new Date()) {
      throw new GoneException(`Link with code ${code} has expired`);
    }
    await this.incrementClicks(code);
    return link;
  }
}
