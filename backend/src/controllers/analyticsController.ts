import { Response } from 'express';
import { Record } from '../models/Record';
import { AuthRequest } from '../middleware/authMiddleware';
import { sequelize } from '../config/database';

export const getDashboardSummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const totalIncomeResult: any = await Record.sum('amount', { where: { type: 'INCOME' } });
    const totalIncome = totalIncomeResult || 0;

    const totalExpenseResult: any = await Record.sum('amount', { where: { type: 'EXPENSE' } });
    const totalExpense = totalExpenseResult || 0;

    const netBalance = totalIncome - totalExpense;

    const categoryBreakdown = await Record.findAll({
      attributes: [
        'category',
        'type',
        [sequelize.fn('SUM', sequelize.col('amount')), 'total'],
      ],
      group: ['category', 'type'],
    });

    const recentRecords = await Record.findAll({
      limit: 5,
      order: [['date', 'DESC']],
    });

    res.json({
      totalIncome,
      totalExpense,
      netBalance,
      categoryBreakdown,
      recentRecords,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
