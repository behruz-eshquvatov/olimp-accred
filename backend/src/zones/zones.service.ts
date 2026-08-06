import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateZoneDto } from './dto/create-zone.dto';
import { UpdateZoneDto } from './dto/update-zone.dto';

@Injectable()
export class ZonesService {
  constructor(private prisma: PrismaService) {}

  async create(createZoneDto: CreateZoneDto) {
    const { allowedCategoryIds, ...zoneData } = createZoneDto;
    return this.prisma.zone.create({
      data: {
        ...zoneData,
        allowedCats: allowedCategoryIds ? {
          connect: allowedCategoryIds.map((id) => ({ id })),
        } : undefined,
      },
      include: {
        allowedCats: true,
      }
    });
  }

  async findAll() {
    const zones = await this.prisma.zone.findMany({
      include: {
        allowedCats: true,
        activeUsers: {
          where: { isOnline: true }
        }
      }
    });

    return zones.map(zone => ({
      ...zone,
      active: zone.activeUsers.length > 0,
      activeUsers: undefined // hide internal details if necessary
    }));
  }

  async update(id: string, updateZoneDto: UpdateZoneDto) {
    const { allowedCategoryIds, ...zoneData } = updateZoneDto;
    
    const updateData: any = { ...zoneData };
    if (allowedCategoryIds) {
      updateData.allowedCats = {
        set: allowedCategoryIds.map((catId) => ({ id: catId })),
      };
    }

    return this.prisma.zone.update({
      where: { id },
      data: updateData,
      include: {
        allowedCats: true,
      },
    });
  }

  async remove(id: string) {
    return this.prisma.$transaction(async (prisma) => {
      // Unassign devices from this zone
      await prisma.device.updateMany({
        where: { zoneId: id },
        data: { zoneId: null },
      });

      // Delete access logs tied to this zone
      await prisma.accessLog.deleteMany({
        where: { zoneId: id },
      });

      // Delete the zone itself
      return prisma.zone.delete({
        where: { id },
      });
    });
  }
}
