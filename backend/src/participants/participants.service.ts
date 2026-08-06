import { Injectable, NotFoundException, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateParticipantDto } from './dto/create-participant.dto';
import { UpdateParticipantDto } from './dto/update-participant.dto';
import * as xlsx from 'xlsx';

@Injectable()
export class ParticipantsService {
  constructor(private prisma: PrismaService) {}

  async create(createParticipantDto: CreateParticipantDto) {
    try {
      return await this.prisma.participant.create({
        data: {
          ...createParticipantDto,
          pinfl: createParticipantDto.pinfl || null,
          documentNum: createParticipantDto.documentNum || null,
          phone: createParticipantDto.phone || null,
          sportType: createParticipantDto.sportType || null,
          region: createParticipantDto.region || null,
        },
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictException('Participant with this PINFL or unique field already exists.');
      }
      throw error;
    }
  }

  async debugQr(payload: string) {
    const trimmed = (payload || '').trim();
    
    // 1. Search by qrTokenId
    let participant = await this.prisma.participant.findUnique({
      where: { qrTokenId: trimmed },
      include: { category: { include: { allowedZones: true } } },
    });
    
    let matchType = 'qrTokenId';
    
    // 2. Search by id
    if (!participant) {
      // Validate if it is a UUID before querying by ID
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (uuidRegex.test(trimmed)) {
        participant = await this.prisma.participant.findUnique({
          where: { id: trimmed },
          include: { category: { include: { allowedZones: true } } },
        });
        matchType = 'id (Internal Database ID)';
      }
    }
    
    if (!participant) {
      return {
        found: false,
        message: `No participant found in database matching payload: "${trimmed}"`,
      };
    }
    
    return {
      found: true,
      matchType,
      participant: {
        id: participant.id,
        fullName: participant.fullName,
        qrTokenId: participant.qrTokenId,
        status: participant.status,
        category: participant.category.name,
        allowedZones: participant.category.allowedZones.map(z => z.name),
      },
      message: `Found participant! Match type: ${matchType}. Status: ${participant.status}.`,
    };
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
    try {
      return await this.prisma.participant.update({
        where: { id },
        data: {
          ...updateParticipantDto,
          pinfl: updateParticipantDto.pinfl === '' ? null : updateParticipantDto.pinfl,
          documentNum: updateParticipantDto.documentNum === '' ? null : updateParticipantDto.documentNum,
          phone: updateParticipantDto.phone === '' ? null : updateParticipantDto.phone,
          sportType: updateParticipantDto.sportType === '' ? null : updateParticipantDto.sportType,
          region: updateParticipantDto.region === '' ? null : updateParticipantDto.region,
        },
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictException('Participant with this PINFL or unique field already exists.');
      }
      throw error;
    }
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
    
    // Prepare data for batch insertion to prevent 504 timeouts
    const participantsData = [];
    
    for (const row of data as any[]) {
      if (!row.fullName || !row.categoryId) continue;

      participantsData.push({
        fullName: row.fullName,
        categoryId: row.categoryId,
        pinfl: row.pinfl?.toString() || null,
        documentNum: row.documentNum?.toString() || null,
        phone: row.phone?.toString() || null,
        sportType: row.sportType || null,
        region: row.region || null,
      });
    }

    if (participantsData.length > 0) {
      try {
        const result = await this.prisma.participant.createMany({
          data: participantsData,
          skipDuplicates: true, // Prevents failure if some rows have duplicate PINFLs
        });
        importedCount = result.count;
      } catch (e) {
        console.error('Batch import failed', e);
        throw new InternalServerErrorException('Failed to import data due to a database error.');
      }
    }

    return { imported: importedCount };
  }
}
