import { sequelize } from './config/database';
import { User } from './models/User';
import { Record } from './models/Record';
import { hashPassword } from './utils/auth';

const seed = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('Database synced (force: true).');

    // Create Admin
    const adminPassword = await hashPassword('admin123');
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@system.com',
      password: adminPassword,
      role: 'ADMIN',
      isActive: true,
    });

    // Create Analyst
    const analystPassword = await hashPassword('analyst123');
    const analyst = await User.create({
      name: 'Financial Analyst',
      email: 'analyst@system.com',
      password: analystPassword,
      role: 'ANALYST',
      isActive: true,
    });

    // Create Viewer
    const viewerPassword = await hashPassword('viewer123');
    const viewer = await User.create({
      name: 'Basic Viewer',
      email: 'viewer@system.com',
      password: viewerPassword,
      role: 'VIEWER',
      isActive: true,
    });

    console.log('Users seeded.');

    const records = [
      { amount: 5000, type: 'INCOME', category: 'Salary', date: new Date('2026-04-01'), description: 'Monthly Salary', userId: admin.id },
      { amount: 200, type: 'EXPENSE', category: 'Food', date: new Date('2026-04-02'), description: 'Groceries', userId: admin.id },
      { amount: 1500, type: 'INCOME', category: 'Freelance', date: new Date('2026-04-03'), description: 'Project X', userId: admin.id },
      { amount: 700, type: 'EXPENSE', category: 'Rent', date: new Date('2026-04-04'), description: 'Office Rent', userId: admin.id },
      { amount: 100, type: 'EXPENSE', category: 'Utilities', date: new Date('2026-04-05'), description: 'Electric bill', userId: admin.id },
    ];

    for (const data of records) {
      await Record.create(data as any);
    }

    console.log('Records seeded.');
    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seed();
