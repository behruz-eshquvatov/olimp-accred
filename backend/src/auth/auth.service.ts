import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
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
    const normalizedInput = (loginDto.username || '').replace(/[@\s]/g, '').toLowerCase();

    let user = await this.prisma.user.findUnique({
      where: { username: normalizedInput },
      include: { role: true },
    });

    if (!user) {
      user = await this.prisma.user.findUnique({
        where: { username: loginDto.username },
        include: { role: true },
      });
    }

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Set user online status upon successful login
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isOnline: true,
        lastOnlineAt: new Date(),
        clientType: (loginDto as any).clientType || 'WEB',
      }
    });

    const payload = { 
      sub: user.id, 
      username: user.username, 
      fullName: user.fullName,
      role: user.role.name,
      permissions: user.role.permissions
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: { 
        id: user.id, 
        username: user.username, 
        fullName: user.fullName || user.username,
        role: user.role.name 
      }
    };
  }

  async getUsers() {
    const users = await this.prisma.user.findMany({
      include: { 
        role: true,
        currentZone: true
      },
      orderBy: { createdAt: 'desc' },
    });
    const now = Date.now();
    return users.map(u => {
      const lastTime = u.lastOnlineAt ? new Date(u.lastOnlineAt).getTime() : 0;
      const diffMs = lastTime > 0 ? Math.abs(now - lastTime) : Infinity;
      const isRecentlyOnline = u.isOnline && diffMs < 5 * 60 * 1000;
      return {
        id: u.id,
        username: u.username,
        fullName: u.fullName || u.username,
        role: u.role?.name || 'OPERATOR',
        status: 'ACTIVE',
        isOnline: !!isRecentlyOnline,
        lastOnlineAt: u.lastOnlineAt,
        currentZone: u.currentZone,
        clientType: u.clientType || 'MOBILE',
        createdAt: u.createdAt,
      };
    });
  }

  async createUser(data: any) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    
    let role = await this.prisma.role.findFirst({
      where: { name: data.roleName }
    });

    if (!role) {
      role = await this.prisma.role.create({
        data: {
          name: data.roleName,
          permissions: []
        }
      });
    }

    const baseUsername = data.username.replace(/[@\s]/g, '').toLowerCase();
    
    const existingUser = await this.prisma.user.findUnique({
      where: { username: baseUsername }
    });

    if (existingUser) {
      throw new BadRequestException(`Username "${baseUsername}" is already taken. Please choose a different username.`);
    }

    return this.prisma.user.create({
      data: {
        fullName: data.fullName,
        username: baseUsername,
        password: hashedPassword,
        roleId: role.id
      }
    });
  }

  async updateUser(id: string, data: any) {
    const updateData: any = {};
    if (data.fullName) updateData.fullName = data.fullName;
    if (data.username) {
      const baseUsername = data.username.replace(/[@\s]/g, '').toLowerCase();
      
      const existingUser = await this.prisma.user.findFirst({
        where: { username: baseUsername, id: { not: id } }
      });

      if (existingUser) {
        throw new BadRequestException(`Username "${baseUsername}" is already taken by another user.`);
      }

      updateData.username = baseUsername;
    }
    if (data.roleId) updateData.roleId = data.roleId;

    return this.prisma.user.update({
      where: { id },
      data: updateData,
    });
  }

  async changePassword(id: string, newPassword: string) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    return this.prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });
  }

  async deleteUser(id: string) {
    // First delete or unassign access logs if needed (we will just set them to null or they cascade)
    // Actually in schema, AccessLog.scannedById is optional, but Prisma by default doesn't SetNull on delete unless specified.
    // Let's manually set scannedById to null for any logs by this user so we don't lose the log itself.
    await this.prisma.accessLog.updateMany({
      where: { scannedById: id },
      data: { scannedById: null }
    });

    return this.prisma.user.delete({
      where: { id },
    });
  }

  async updatePresence(id: string, data: { currentZoneId?: string; clientType?: string }) {
    const updateData: any = {
      lastOnlineAt: new Date(),
      isOnline: true,
      clientType: data.clientType || 'MOBILE',
    };
    if (data.currentZoneId) {
      updateData.currentZoneId = data.currentZoneId;
    }
    return this.prisma.user.update({
      where: { id },
      data: updateData,
    });
  }
}
