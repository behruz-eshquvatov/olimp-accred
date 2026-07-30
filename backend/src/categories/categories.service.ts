import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async create(createCategoryDto: any) {
    const { allowedZones, ...rest } = createCategoryDto;
    return this.prisma.category.create({
      data: {
        ...rest,
        allowedZones: allowedZones ? {
          connect: allowedZones.map((zId: string) => ({ id: zId }))
        } : undefined
      },
      include: {
        allowedZones: true,
      }
    });
  }

  async findAll() {
    return this.prisma.category.findMany({
      include: {
        allowedZones: true,
      }
    });
  }

  async update(id: string, data: any) {
    const { allowedZones, ...rest } = data;
    return this.prisma.category.update({
      where: { id },
      data: {
        ...rest,
        allowedZones: allowedZones ? {
          set: allowedZones.map((zId: string) => ({ id: zId }))
        } : undefined
      },
      include: {
        allowedZones: true,
      }
    });
  }

  async remove(id: string) {
    return this.prisma.category.delete({
      where: { id }
    });
  }
}
