import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingDown, TrendingUp, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface Summary {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  categoryBreakdown: any[];
  recentRecords: any[];
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'VIEWER') {
      setLoading(false);
      return;
    }

    const fetchSummary = async () => {
      try {
        const { data } = await api.get('/analytics/summary');
        setSummary(data);
      } catch (error) {
        console.error('Error fetching summary', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [user]);

  if (loading) return <div className="flex h-64 items-center justify-center"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div>;

  if (user?.role === 'VIEWER') {
    return (
      <div className="glass p-12 rounded-2xl text-center max-w-2xl mx-auto mt-12 animate-slide-up border border-slate-700/50">
        <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-Inner">
           <Wallet className="h-10 w-10 text-slate-400" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">Welcome to FinancePulse</h2>
        <p className="text-slate-400 text-lg">Your account is currently set to <span className="text-blue-400 font-semibold">Viewer</span> privileges. Upgrade your role to unlock advanced analytics and manage financial records.</p>
      </div>
    );
  }

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'];

  const categoryData = summary?.categoryBreakdown.map(item => ({
    name: item.category,
    value: item.total,
  })) || [];

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="glass overflow-hidden rounded-2xl relative group transition-all duration-300 hover:shadow-[0_8px_30px_rgba(59,130,246,0.15)] hover:-translate-y-1">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-green-500/20 rounded-full blur-2xl group-hover:bg-green-500/30 transition-all"></div>
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-500/10 rounded-xl p-3 border border-green-500/20">
                <ArrowUpRight className="h-8 w-8 text-green-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dt className="text-sm font-medium text-slate-400 uppercase tracking-wider">Total Income</dt>
                <dd className="text-3xl font-bold text-white mt-1">${summary?.totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</dd>
              </div>
            </div>
          </div>
        </div>

        <div className="glass overflow-hidden rounded-2xl relative group transition-all duration-300 hover:shadow-[0_8px_30px_rgba(239,68,68,0.15)] hover:-translate-y-1">
           <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-red-500/20 rounded-full blur-2xl group-hover:bg-red-500/30 transition-all"></div>
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-red-500/10 rounded-xl p-3 border border-red-500/20">
                <ArrowDownRight className="h-8 w-8 text-red-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dt className="text-sm font-medium text-slate-400 uppercase tracking-wider">Total Expenses</dt>
                <dd className="text-3xl font-bold text-white mt-1">${summary?.totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}</dd>
              </div>
            </div>
          </div>
        </div>

        <div className="glass overflow-hidden rounded-2xl relative group transition-all duration-300 hover:shadow-[0_8px_30px_rgba(139,92,246,0.15)] hover:-translate-y-1">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-purple-500/20 rounded-full blur-2xl group-hover:bg-purple-500/30 transition-all"></div>
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-500/10 rounded-xl p-3 border border-purple-500/20">
                <Wallet className="h-8 w-8 text-purple-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dt className="text-sm font-medium text-slate-400 uppercase tracking-wider">Net Balance</dt>
                <dd className="text-3xl font-bold text-white mt-1">${summary?.netBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</dd>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass rounded-2xl p-6 col-span-2 flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center"><TrendingUp className="mr-2 h-5 w-5 text-blue-400"/> Income vs Expense Flow</h3>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Income', amount: summary?.totalIncome || 0 },
                { name: 'Expense', amount: summary?.totalExpense || 0 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} itemStyle={{ color: '#fff' }}/>
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {
                    [{name: 'Income'}, {name: 'Expense'}].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#f43f5e'} />
                    ))
                  }
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-6">Categorical Breakdown</h3>
          <div className="flex-1 min-h-[300px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }} itemStyle={{ color: '#fff' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass rounded-2xl overflow-hidden border border-slate-700/50">
        <div className="px-6 py-5 border-b border-slate-700/50 bg-slate-800/30">
          <h3 className="text-lg font-semibold text-white">Recent Transactions</h3>
        </div>
        <ul className="divide-y divide-slate-700/50">
          {summary?.recentRecords.map((record) => (
            <li key={record.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors">
              <div className="flex items-center">
                <div className={`p-2 rounded-full mr-4 ${record.type === 'INCOME' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                   {record.type === 'INCOME' ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{record.description || record.category}</p>
                  <p className="text-xs text-slate-400 mt-1">{new Date(record.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric'})} &middot; {record.category}</p>
                </div>
              </div>
              <div className={`text-sm font-bold ${record.type === 'INCOME' ? 'text-green-400' : 'text-red-400'}`}>
                {record.type === 'INCOME' ? '+' : '-'}${Number(record.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </li>
          ))}
          {summary?.recentRecords.length === 0 && (
            <li className="px-6 py-8 text-center text-slate-500">No recent transactions found.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
