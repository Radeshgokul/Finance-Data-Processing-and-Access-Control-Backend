import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { User } from './User';

export class Record extends Model {
  declare id: number;
  declare amount: number;
  declare type: 'INCOME' | 'EXPENSE';
  declare category: string;
  declare date: Date;
  declare description: string;
  declare userId: number;
}

Record.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    amount: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('INCOME', 'EXPENSE'),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'records',
    sequelize,
  }
);

User.hasMany(Record, { foreignKey: 'userId', as: 'records' });
Record.belongsTo(User, { foreignKey: 'userId', as: 'user' });
