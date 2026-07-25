import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateZoneDto } from './dto/create-zone.dto';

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
    return this.prisma.zone.findMany({
      include: {
        allowedCats: true,
      }
    });
  }
}
