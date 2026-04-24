import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Plus, CreditCard, ArrowUpRight, ArrowDownRight, Activity, Wallet } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'react-toastify';
import { Link } from 'react-router';

const Dashboard = () => {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/accounts');
      setAccounts(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch accounts');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async (type) => {
    try {
      setIsCreating(true);
      await api.post('/accounts', { accountType: type, initialBalance: 0 }); // Assuming default is 0 or handled by backend
      toast.success(`${type} account created successfully!`);
      fetchAccounts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create account');
    } finally {
      setIsCreating(false);
    }
  };

  const totalBalance = accounts.reduce((acc, account) => acc + account.balance, 0);

  if (loading) {
    return <div className="flex h-64 items-center justify-center text-primary">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1>
          <p className="text-gray-400 mt-1">Welcome back, {user?.username}. Here's your financial overview.</p>
        </div>
        
        <div className="flex gap-3">
          <div className="dropdown relative group">
            <button 
              disabled={isCreating}
              className="bg-primary hover:bg-primary-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> New Account
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-dark-800 border border-dark-600 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
              <button 
                onClick={() => handleCreateAccount('SAVINGS')}
                className="w-full text-left px-4 py-3 text-sm text-gray-300 hover:bg-dark-700 hover:text-white transition-colors"
              >
                Savings Account
              </button>
              <button 
                onClick={() => handleCreateAccount('CHECKING')}
                className="w-full text-left px-4 py-3 text-sm text-gray-300 hover:bg-dark-700 hover:text-white transition-colors border-t border-dark-700"
              >
                Checking Account
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 rounded-2xl border-l-4 border-l-primary"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-400">Total Balance</p>
              <h2 className="text-3xl font-bold text-white mt-1">
                ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </h2>
            </div>
            <div className="p-3 bg-primary/20 rounded-xl">
              <Wallet className="w-6 h-6 text-primary" />
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 rounded-2xl border-l-4 border-l-emerald-500"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-400">Active Accounts</p>
              <h2 className="text-3xl font-bold text-white mt-1">{accounts.length}</h2>
            </div>
            <div className="p-3 bg-emerald-500/20 rounded-xl">
              <CreditCard className="w-6 h-6 text-emerald-500" />
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6 rounded-2xl border-l-4 border-l-blue-500"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-400">Account Status</p>
              <h2 className="text-xl font-bold text-white mt-1">All Systems Normal</h2>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <Activity className="w-6 h-6 text-blue-500" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Accounts List */}
      <div>
        <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary" /> Your Accounts
        </h3>
        
        {accounts.length === 0 ? (
          <div className="glass-card p-10 text-center rounded-2xl border-dashed border-2 border-dark-600">
            <div className="w-16 h-16 bg-dark-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Wallet className="w-8 h-8 text-gray-500" />
            </div>
            <h4 className="text-lg font-medium text-white">No accounts found</h4>
            <p className="text-gray-400 mt-2 max-w-sm mx-auto">You don't have any accounts yet. Create a savings or checking account to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {accounts.map((account, index) => (
              <motion.div
                key={account.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card p-6 rounded-2xl group hover:border-primary/50 transition-colors relative overflow-hidden"
              >
                {/* Decoration background */}
                <div className="absolute -right-10 -top-10 w-32 h-32 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors"></div>

                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wide ${
                      account.accountType === 'SAVINGS' 
                        ? 'bg-blue-500/20 text-blue-400' 
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {account.accountType}
                    </span>
                    <p className="text-gray-400 text-sm mt-3 font-mono">#{account.accountNumber}</p>
                  </div>
                </div>
                
                <h3 className="text-3xl font-bold text-white mb-6">
                  ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </h3>

                <div className="flex gap-2 border-t border-dark-700 pt-4">
                  <Link 
                    to={`/transactions/deposit?accountId=${account.id}`}
                    className="flex-1 flex items-center justify-center gap-1 text-sm bg-dark-800 hover:bg-dark-700 text-emerald-400 py-2 rounded-lg transition-colors"
                  >
                    <ArrowDownRight className="w-4 h-4" /> Deposit
                  </Link>
                  <Link 
                    to={`/transactions/withdraw?accountId=${account.id}`}
                    className="flex-1 flex items-center justify-center gap-1 text-sm bg-dark-800 hover:bg-dark-700 text-rose-400 py-2 rounded-lg transition-colors"
                  >
                    <ArrowUpRight className="w-4 h-4" /> Withdraw
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
