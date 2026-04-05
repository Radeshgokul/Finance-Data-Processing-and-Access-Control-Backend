import { Response } from 'express';
import { Record } from '../models/Record';
import { AuthRequest } from '../middleware/authMiddleware';
import { z } from 'zod';
import { Op } from 'sequelize';

export const getRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, type, category, search } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const whereClause: any = {};

    if (type) whereClause.type = type;
    if (category) whereClause.category = category;
    if (search) {
      whereClause.description = { [Op.like]: `%${search}%` };
    }

    const { count, rows } = await Record.findAndCountAll({
      where: whereClause,
      limit: Number(limit),
      offset,
      order: [['date', 'DESC']],
    });

    res.json({
      records: rows,
      total: count,
      page: Number(page),
      pages: Math.ceil(count / Number(limit)),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

const recordSchema = z.object({
  amount: z.number().positive(),
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().min(1),
  date: z.string(), // simplified, usually ISO string
  description: z.string().optional(),
});

export const createRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = recordSchema.parse(req.body);
    
    const record = await Record.create({
      ...data,
      date: new Date(data.date),
      userId: req.user!.id,
    });

    res.status(201).json(record);
  } catch (error: any) {
    const msg = error.errors ? error.errors.map((e: any) => e.message).join(', ') : error.message;
    res.status(400).json({ message: msg });
  }
};

export const updateRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = recordSchema.partial().parse(req.body);
    const record = await Record.findByPk(Number(req.params.id));

    if (!record) {
      res.status(404).json({ message: 'Record not found' });
      return;
    }

    if (data.date) {
      (data as any).date = new Date(data.date);
    }

    await record.update(data);
    res.json(record);
  } catch (error: any) {
    const msg = error.errors ? error.errors.map((e: any) => e.message).join(', ') : error.message;
    res.status(400).json({ message: msg });
  }
};

export const deleteRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const record = await Record.findByPk(Number(req.params.id));

    if (!record) {
      res.status(404).json({ message: 'Record not found' });
      return;
    }

    await record.destroy();
    res.json({ message: 'Record removed successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
