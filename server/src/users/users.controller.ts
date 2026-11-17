import {
  Controller,
  Get,
  SerializeOptions,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import type { AuthUser } from '../auth/types/auth-user.js';

@ApiTags('Users')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
@ApiTooManyRequestsResponse({ description: 'Rate limit exceeded' })
@Controller('users')
@SerializeOptions({ type: UserResponseDto })
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get the authenticated user' })
  @ApiOkResponse({ type: UserResponseDto })
  async findMe(@CurrentUser() user: AuthUser) {
    const foundUser = await this.usersService.findById(user.id);
    if (!foundUser) {
      throw new UnauthorizedException();
    }
    return foundUser;
  }
}
