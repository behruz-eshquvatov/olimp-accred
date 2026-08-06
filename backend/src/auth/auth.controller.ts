import { Controller, Post, Get, Body, HttpCode, HttpStatus, Param, Patch, Delete, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './roles.decorator';

@ApiTags('Authentication & Users')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in to get an access token and user info' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all system users' })
  async getUsers() {
    return this.authService.getUsers();
  }

  @Post('users')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Create a new user (Super Admin only)' })
  async createUser(@Body() data: any) {
    return this.authService.createUser(data);
  }

  @Patch('users/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Update user details (Super Admin only)' })
  async updateUser(@Param('id') id: string, @Body() data: any) {
    return this.authService.updateUser(id, data);
  }

  @Patch('users/:id/password')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Change user password (Super Admin only)' })
  async changePassword(@Param('id') id: string, @Body() data: any) {
    return this.authService.changePassword(id, data.newPassword);
  }

  @Delete('users/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Delete user (Super Admin only)' })
  async deleteUser(@Param('id') id: string) {
    return this.authService.deleteUser(id);
  }

  @Post('ping')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update user online status (ping)' })
  async ping(@Req() req: any, @Body() data: { currentZoneId?: string; clientType?: string }) {
    return this.authService.updatePresence(req.user.userId || req.user.id, data);
  }
}
