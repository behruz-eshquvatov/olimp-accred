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
      include: { 
        role: true,
        currentZone: true
      },
      orderBy: { createdAt: 'desc' },
    });
    return users.map(u => ({
      id: u.id,
      username: u.username,
      fullName: u.fullName,
      role: u.role?.name || 'OPERATOR',
      status: 'ACTIVE',
      isOnline: u.isOnline,
      lastOnlineAt: u.lastOnlineAt,
      currentZone: u.currentZone,
      clientType: u.clientType,
      createdAt: u.createdAt,
    }));
  }

  async updateUser(id: string, data: any) {
    const updateData: any = {};
    if (data.fullName) updateData.fullName = data.fullName;
    if (data.username) updateData.username = data.username;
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
    return this.prisma.user.update({
      where: { id },
      data: {
        lastOnlineAt: new Date(),
        isOnline: true,
        currentZoneId: data.currentZoneId,
        clientType: data.clientType,
      }
    });
  }
}
