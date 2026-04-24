import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from 'react-toastify';
import { Users as UsersIcon, ShieldAlert, Loader2, ChevronDown, ChevronUp, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedUser, setExpandedUser] = useState(null);
  const [userAccounts, setUserAccounts] = useState({});
  const [loadingAccounts, setLoadingAccounts] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch users list');
    } finally {
      setLoading(false);
    }
  };

  const toggleUserExpansion = async (userId) => {
    if (expandedUser === userId) {
      setExpandedUser(null);
      return;
    }
    
    setExpandedUser(userId);
    if (!userAccounts[userId]) {
      setLoadingAccounts(true);
      try {
        const response = await api.get(`/admin/users/${userId}/accounts`);
        setUserAccounts(prev => ({ ...prev, [userId]: response.data.data }));
      } catch (error) {
        toast.error('Failed to fetch user accounts');
      } finally {
        setLoadingAccounts(false);
      }
    }
  };

  if (loading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-destructive/20 rounded-xl">
          <ShieldAlert className="w-6 h-6 text-destructive" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">System Administration</h1>
          <p className="text-gray-400 mt-1">Manage registered users and oversee their accounts.</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden border border-dark-700">
        <div className="p-6 border-b border-dark-700 bg-dark-800/50 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <UsersIcon className="w-5 h-5 text-primary" /> Registered Users ({users.length})
          </h2>
        </div>

        <div className="divide-y divide-dark-700">
          {users.map(user => (
            <div key={user.id} className="bg-dark-900/30">
              {/* User Row */}
              <div 
                className="p-4 md:p-6 flex flex-col md:flex-row justify-between items-start md:items-center cursor-pointer hover:bg-dark-800/50 transition-colors"
                onClick={() => toggleUserExpansion(user.id)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{user.username}</h3>
                    <p className="text-sm text-gray-400">{user.email}</p>
                  </div>
                </div>
                
                <div className="mt-4 md:mt-0 flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    user.role === 'ROLE_ADMIN' ? 'bg-destructive/20 text-destructive' : 'bg-blue-500/20 text-blue-400'
                  }`}>
                    {user.role}
                  </span>
                  <button className="text-gray-400 hover:text-white p-2">
                    {expandedUser === user.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Expanded Accounts Detail */}
              <AnimatePresence>
                {expandedUser === user.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-dark-700 bg-dark-900/80"
                  >
                    <div className="p-6 pl-20">
                      <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <CreditCard className="w-4 h-4" /> User Accounts
                      </h4>
                      
                      {loadingAccounts && !userAccounts[user.id] ? (
                        <div className="flex items-center gap-2 text-primary text-sm">
                          <Loader2 className="w-4 h-4 animate-spin" /> Loading accounts...
                        </div>
                      ) : !userAccounts[user.id] || userAccounts[user.id].length === 0 ? (
                        <p className="text-sm text-gray-500">This user does not have any accounts.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {userAccounts[user.id].map(acc => (
                            <div key={acc.id} className="bg-dark-800 p-4 rounded-xl border border-dark-600">
                              <div className="flex justify-between items-start mb-2">
                                <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${
                                  acc.accountType === 'SAVINGS' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'
                                }`}>
                                  {acc.accountType}
                                </span>
                                <span className="text-xs text-gray-500 font-mono">#{acc.accountNumber.slice(-4)}</span>
                              </div>
                              <p className="text-2xl font-bold text-white mt-3">
                                ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
          {users.length === 0 && (
            <div className="p-8 text-center text-gray-400">No users found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
