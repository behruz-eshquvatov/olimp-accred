import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async getSystemSettings() {
    const settings = await this.prisma.systemSetting.findMany();
    const result: Record<string, string> = {};
    for (const setting of settings) {
      result[setting.key] = setting.value;
    }
    return result;
  }

  async updateSystemSettings(data: Record<string, string>) {
    const keys = Object.keys(data);
    for (const key of keys) {
      await this.prisma.systemSetting.upsert({
        where: { key },
        update: { value: data[key] },
        create: { key, value: data[key] },
      });
    }
    return this.getSystemSettings();
  }

  async getMealRules() {
    return this.prisma.mealRule.findMany({
      include: {
        allowedCats: true,
      },
      orderBy: {
        startTime: 'asc'
      }
    });
  }

  async createMealRule(data: any) {
    const { allowedCategoryIds, ...ruleData } = data;
    return this.prisma.mealRule.create({
      data: {
        ...ruleData,
        allowedCats: allowedCategoryIds ? {
          connect: allowedCategoryIds.map((id: string) => ({ id })),
        } : undefined,
      },
      include: {
        allowedCats: true,
      },
    });
  }

  async updateMealRule(id: string, data: any) {
    const { allowedCategoryIds, ...ruleData } = data;
    return this.prisma.mealRule.update({
      where: { id },
      data: {
        ...ruleData,
        allowedCats: allowedCategoryIds ? {
          set: allowedCategoryIds.map((id: string) => ({ id })),
        } : undefined,
      },
      include: {
        allowedCats: true,
      },
    });
  }

  async deleteMealRule(id: string) {
    return this.prisma.mealRule.delete({
      where: { id },
    });
  }
}
