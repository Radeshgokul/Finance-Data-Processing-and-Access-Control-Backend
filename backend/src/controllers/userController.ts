import { Request, Response } from 'express';
import { User } from '../models/User';
import { z } from 'zod';

export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] }
    });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

const updateRoleSchema = z.object({
  role: z.enum(['VIEWER', 'ANALYST', 'ADMIN']),
});

export const updateUserRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role } = updateRoleSchema.parse(req.body);
    const user = await User.findByPk(Number(req.params.id));

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    user.role = role;
    await user.save();

    res.json({ message: 'User role updated successfully', user: { id: user.id, role: user.role } });
  } catch (error: any) {
    res.status(400).json({ message: error.errors || error.message });
  }
};

const updateStatusSchema = z.object({
  isActive: z.boolean(),
});

export const updateUserStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { isActive } = updateStatusSchema.parse(req.body);
    const user = await User.findByPk(Number(req.params.id));

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    user.isActive = isActive;
    await user.save();

    res.json({ message: 'User status updated successfully', user: { id: user.id, isActive: user.isActive } });
  } catch (error: any) {
    res.status(400).json({ message: error.errors || error.message });
  }
};
