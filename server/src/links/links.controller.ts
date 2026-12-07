import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  SerializeOptions,
} from '@nestjs/common';
import { minutes, Throttle } from '@nestjs/throttler';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiBearerAuth,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { LinksService } from './links.service.js';
import { CreateLinkDto } from './dto/create-link.dto.js';
import { LinkResponseDto } from './dto/link-response.dto.js';
import type { AuthUser } from '../auth/types/auth-user.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';

@ApiTags('Links')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
@ApiTooManyRequestsResponse({ description: 'Rate limit exceeded' })
@Controller('links')
@SerializeOptions({ type: LinkResponseDto })
export class LinksController {
  constructor(private readonly linksService: LinksService) {}

  @Post()
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  @ApiOperation({ summary: 'Create a short link' })
  @ApiCreatedResponse({ type: LinkResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiConflictResponse({ description: 'Alias is already taken' })
  create(@Body() body: CreateLinkDto, @CurrentUser() user: AuthUser) {
    return this.linksService.create(body, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List links of the current user' })
  @ApiOkResponse({ type: [LinkResponseDto] })
  findAll(@CurrentUser() user: AuthUser) {
    return this.linksService.findAll(user.id);
  }

  @Get(':code')
  @ApiOperation({ summary: 'Get own link by code' })
  @ApiOkResponse({ type: LinkResponseDto })
  @ApiNotFoundResponse({ description: 'Link not found' })
  findOne(@Param('code') code: string, @CurrentUser() user: AuthUser) {
    return this.linksService.findByCode(code, user.id);
  }
}
