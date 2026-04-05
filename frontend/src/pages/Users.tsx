import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { UserCheck, Shield, Eye } from 'lucide-react';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch {
      toast.error('Failed to load users');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (id: number, newRole: string) => {
    try {
      await api.put(`/users/${id}/role`, { role: newRole });
      toast.success('System Role synchronized successfully', { style: { background: '#10b981', color: '#fff' }});
      fetchUsers();
    } catch {
      toast.error('Failed to update system role');
    }
  };

  const handleStatusChange = async (id: number, currentStatus: boolean) => {
    try {
      await api.put(`/users/${id}/status`, { isActive: !currentStatus });
      toast.success(`User set to ${!currentStatus ? 'Active' : 'Inactive'}`, { style: { background: '#3b82f6', color: '#fff' }});
      fetchUsers();
    } catch {
      toast.error('Failed to push status action');
    }
  };

  const RoleIcon = ({ role }: { role: string }) => {
    if (role === 'ADMIN') return <Shield className="h-4 w-4 text-purple-400 inline mr-2" />;
    if (role === 'ANALYST') return <UserCheck className="h-4 w-4 text-blue-400 inline mr-2" />;
    return <Eye className="h-4 w-4 text-slate-400 inline mr-2" />;
  };

  return (
    <div className="animate-fade-in pb-12">
      <div className="glass shadow-2xl rounded-2xl overflow-hidden border border-slate-700/50">
        <div className="px-6 py-5 border-b border-slate-700/50 bg-slate-800/30 flex justify-between items-center">
            <h2 className="text-xl font-bold text-white tracking-tight">Identity Access Management</h2>
            <div className="text-sm font-semibold text-slate-400 bg-slate-800 px-3 py-1 rounded-full border border-slate-700 shadow-Inner">Total Users: {users.length}</div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-700/50">
            <thead className="bg-slate-800/40">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Account Identity</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Email Binding</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Auth Role</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">Operational Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                         <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold mr-3 shadow-lg">{u.name.charAt(0)}</div>
                         <div className="text-sm font-semibold text-white">{u.name}</div>
                      </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{u.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    <div className="flex items-center relative">
                        <select 
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="block w-full pl-3 pr-8 py-1.5 bg-slate-700/50 border border-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors cursor-pointer appearance-none font-medium"
                        >
                        <option value="VIEWER">Viewer</option>
                        <option value="ANALYST">Analyst</option>
                        <option value="ADMIN">Administrator</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                            <RoleIcon role={u.role} />
                        </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button 
                      onClick={() => handleStatusChange(u.id, u.isActive)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-lg ${u.isActive ? 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'}`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
