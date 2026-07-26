import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { username: loginDto.username },
      include: { role: true }, // Include role for RBAC
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { 
      sub: user.id, 
      username: user.username, 
      role: user.role.name,
      permissions: user.role.permissions
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, username: user.username, role: user.role.name }
    };
  }

  async getUsers() {
    const users = await this.prisma.user.findMany({
      include: { role: true },
      orderBy: { createdAt: 'desc' },
    });
    return users.map(u => ({
      id: u.id,
      username: u.username,
      fullName: u.fullName,
      role: u.role?.name || 'OPERATOR',
      status: 'ACTIVE',
      lastLogin: u.updatedAt ? new Date(u.updatedAt).toLocaleString() : undefined,
    }));
  }
}
