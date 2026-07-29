import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateParticipantDto } from './dto/create-participant.dto';
import { UpdateParticipantDto } from './dto/update-participant.dto';
import * as xlsx from 'xlsx';

@Injectable()
export class ParticipantsService {
  constructor(private prisma: PrismaService) {}

  async create(createParticipantDto: CreateParticipantDto) {
    return this.prisma.participant.create({
      data: createParticipantDto,
    });
  }

  async findAll(skip?: number, take?: number, categoryId?: string, search?: string) {
    const where: any = {};
    if (categoryId) {
      where.categoryId = categoryId;
    }
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { documentNum: { contains: search, mode: 'insensitive' } },
        { pinfl: { contains: search, mode: 'insensitive' } },
      ];
    }
    return this.prisma.participant.findMany({
      skip,
      take,
      where,
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const participant = await this.prisma.participant.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!participant) throw new NotFoundException('Participant not found');
    return participant;
  }

  async update(id: string, updateParticipantDto: UpdateParticipantDto) {
    return this.prisma.participant.update({
      where: { id },
      data: updateParticipantDto,
    });
  }

  async remove(id: string) {
    // Hard delete participant and their related logs
    return this.prisma.$transaction(async (tx) => {
      await tx.accessLog.deleteMany({ where: { participantId: id } });
      await tx.mealLog.deleteMany({ where: { participantId: id } });
      return tx.participant.delete({ where: { id } });
    });
  }

  async importExcel(buffer: Buffer) {
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    let importedCount = 0;
    
    // Minimal excel import assuming columns match Prisma field names roughly
    for (const row of data as any[]) {
      if (!row.fullName || !row.categoryId) continue;

      try {
        await this.prisma.participant.create({
          data: {
            fullName: row.fullName,
            categoryId: row.categoryId,
            pinfl: row.pinfl?.toString(),
            documentNum: row.documentNum?.toString(),
            phone: row.phone?.toString(),
            sportType: row.sportType,
            region: row.region,
          }
        });
        importedCount++;
      } catch (e) {
        console.error('Failed to import row', row, e);
      }
    }

    return { imported: importedCount };
  }
}
