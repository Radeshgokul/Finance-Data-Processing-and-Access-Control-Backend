import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import { Plus, Search, Trash2, Edit, Calendar, Tag, FileText, DollarSign } from 'lucide-react';

interface Record {
  id: number;
  amount: number;
  type: string;
  category: string;
  date: string;
  description: string;
}

export default function Records() {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';

  const [records, setRecords] = useState<Record[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ id: 0, amount: '', type: 'EXPENSE', category: '', date: '', description: '' });

  const fetchRecords = async () => {
    try {
      const { data } = await api.get(`/records?page=${page}&limit=10&search=${search}`);
      setRecords(data.records);
      setTotalPages(data.pages);
    } catch {
      toast.error('Failed to load records', { style: { background: '#ef4444', color: '#fff' }});
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [page, search]);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this record?')) return;
    try {
      await api.delete(`/records/${id}`);
      toast.success('Record removed securely', { style: { background: '#10b981', color: '#fff' }});
      fetchRecords();
    } catch {
      toast.error('Failed to delete', { style: { background: '#ef4444', color: '#fff' }});
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsedAmount = Number(formData.amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        toast.error('Amount must be a positive number', { style: { background: '#ef4444', color: '#fff' }});
        return;
      }

      const payload = {
        amount: parsedAmount,
        type: formData.type,
        category: formData.category,
        date: formData.date || new Date().toISOString().split('T')[0],
        description: formData.description,
      };

      if (formData.id) {
        await api.put(`/records/${formData.id}`, payload);
        toast.success('Record updated perfectly', { style: { background: '#10b981', color: '#fff' }});
      } else {
        await api.post('/records', payload);
        toast.success('New record created seamlessly', { style: { background: '#10b981', color: '#fff' }});
      }
      setIsModalOpen(false);
      fetchRecords();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to process request', { style: { background: '#ef4444', color: '#fff' }});
    }
  };

  return (
    <div className="animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-end sm:items-center mb-8 gap-4">
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-500" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2.5 glass border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="Search records dynamically..."
            value={search}
            onChange={(e) => {
               setSearch(e.target.value);
               setPage(1);
            }}
          />
        </div>
        {isAdmin && (
          <button
            onClick={() => {
              setFormData({ id: 0, amount: '', type: 'EXPENSE', category: '', date: new Date().toISOString().split('T')[0], description: '' });
              setIsModalOpen(true);
            }}
            className="inline-flex items-center justify-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.3)] text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-slate-900 transition-all transform hover:-translate-y-0.5"
          >
            <Plus className="-ml-1 mr-2 h-5 w-5" />
            Add New Record
          </button>
        )}
      </div>

      <div className="glass rounded-2xl overflow-hidden border border-slate-700/50 shadow-xl">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-700/50">
            <thead className="bg-slate-800/40">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Description</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Amount</th>
                {isAdmin && <th className="px-6 py-4 text-right text-xs font-semibold text-slate-300 uppercase tracking-wider">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {records.map((record) => (
                <tr key={record.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {new Date(record.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-medium">{record.description || <span className="text-slate-500 italic">No entry</span>}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-slate-700 border border-slate-600 text-white">
                      {record.category}
                    </span>
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${record.type === 'INCOME' ? 'text-green-400' : 'text-red-400'}`}>
                    {record.type === 'INCOME' ? '+' : '-'}${Number(record.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => {
                        setFormData({ ...record, amount: record.amount.toString(), date: record.date.substring(0, 10) });
                        setIsModalOpen(true);
                      }} className="text-blue-400 hover:text-blue-300 mr-4 transition-colors">
                        <Edit className="h-5 w-5 inline" />
                      </button>
                      <button onClick={() => handleDelete(record.id)} className="text-red-400 hover:text-red-300 transition-colors">
                        <Trash2 className="h-5 w-5 inline" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                   <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      No records found matching your criteria.
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-slate-800/40 border-t border-slate-700/50 flex items-center justify-between">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="px-4 py-2 border border-slate-600 rounded-lg bg-slate-700/50 text-white hover:bg-slate-600 disabled:opacity-50 transition-colors"
          >
            Previous
          </button>
          <span className="text-sm text-slate-400 font-medium bg-slate-800 px-4 py-1.5 rounded-full border border-slate-700">Page {page} of {totalPages || 1}</span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage(p => p + 1)}
            className="px-4 py-2 border border-slate-600 rounded-lg bg-slate-700/50 text-white hover:bg-slate-600 disabled:opacity-50 transition-colors"
          >
            Next
          </button>
        </div>
      </div>

      {/* Modern Glass Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity" onClick={() => setIsModalOpen(false)}></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>
            <div className="inline-block align-bottom glass rounded-2xl border border-slate-700/50 text-left overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)] transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full animate-slide-up">
              <form onSubmit={handleSave}>
                <div className="px-6 pt-6 pb-6 p-4">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                    <Edit className="h-6 w-6 mr-2 text-blue-400"/>
                    {formData.id ? 'Edit Transaction' : 'Record Transaction'}
                  </h3>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Transaction Type</label>
                      <select required value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="block w-full px-3 py-2.5 bg-slate-800/80 border border-slate-600 text-white rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors">
                        <option value="EXPENSE">Expense</option>
                        <option value="INCOME">Income</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Amount ($)</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><DollarSign className="h-4 w-4 text-slate-400" /></div>
                        <input type="number" step="0.01" min="0.01" required value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} className="block w-full pl-9 pr-3 py-2.5 bg-slate-800/80 border border-slate-600 text-white rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors" placeholder="0.00" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Category</label>
                      <div className="relative">
                         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Tag className="h-4 w-4 text-slate-400" /></div>
                        <input type="text" required value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="block w-full pl-9 pr-3 py-2.5 bg-slate-800/80 border border-slate-600 text-white rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors" placeholder="e.g. Groceries" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Description (Optional)</label>
                      <div className="relative">
                         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pt-2.5 pointer-events-none"><FileText className="h-4 w-4 text-slate-400" /></div>
                        <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="block w-full pl-9 pr-3 py-2.5 bg-slate-800/80 border border-slate-600 text-white rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors h-24 resize-none" placeholder="Add some notes..."></textarea>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Date</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Calendar className="h-4 w-4 text-slate-400" /></div>
                        <input type="date" required value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="block w-full pl-9 pr-3 py-2.5 bg-slate-800/80 border border-slate-600 text-[15px] sm:text-sm text-white rounded-xl focus:ring-blue-500 focus:border-blue-500 transition-colors" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-slate-700 bg-slate-800/30 flex sm:flex-row-reverse gap-3 rounded-b-2xl">
                  <button type="submit" className="w-full sm:w-auto inline-flex justify-center items-center px-6 py-2.5 border border-transparent rounded-xl shadow-lg text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-slate-900 transition-all transform hover:-translate-y-0.5">
                    Save Record
                  </button>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto inline-flex justify-center items-center px-6 py-2.5 border border-slate-600 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-700/50 transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
