import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import api from '../../api/axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, ArrowRightLeft, History, Loader2 } from 'lucide-react';

const transactionSchema = z.object({
  amount: z.number({ invalid_type_error: "Amount is required" }).positive("Amount must be positive"),
  targetAccountId: z.string().optional(),
});

const Transactions = () => {
  const [searchParams] = useSearchParams();
  const initialAction = searchParams.get('action') || 'history'; // history, deposit, withdraw, transfer
  const initialAccountId = searchParams.get('accountId');

  const [activeTab, setActiveTab] = useState(
    ['deposit', 'withdraw', 'transfer'].includes(window.location.pathname.split('/').pop()) 
      ? window.location.pathname.split('/').pop() 
      : 'history'
  );
  
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState(initialAccountId || '');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    if (selectedAccountId && activeTab === 'history') {
      fetchHistory(selectedAccountId);
    }
  }, [selectedAccountId, activeTab]);

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/accounts');
      setAccounts(response.data.data);
      if (!selectedAccountId && response.data.data.length > 0) {
        setSelectedAccountId(response.data.data[0].id.toString());
      }
    } catch (error) {
      toast.error('Failed to fetch accounts');
    }
  };

  const fetchHistory = async (accountId) => {
    setLoading(true);
    try {
      const response = await api.get(`/transactions/history/${accountId}`);
      setHistory(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch transaction history');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'history', label: 'History', icon: History },
    { id: 'deposit', label: 'Deposit', icon: ArrowDownRight },
    { id: 'withdraw', label: 'Withdraw', icon: ArrowUpRight },
    { id: 'transfer', label: 'Transfer', icon: ArrowRightLeft },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Transactions</h1>
        <p className="text-gray-400 mt-1">Manage your funds and view account activity.</p>
      </div>

      {/* Account Selector */}
      <div className="glass-card p-6 rounded-2xl flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-gray-400 mb-2">Select Account</label>
          <select 
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            className="w-full md:w-64 bg-dark-900 border border-dark-600 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
          >
            {accounts.length === 0 && <option value="">No accounts available</option>}
            {accounts.map(acc => (
              <option key={acc.id} value={acc.id}>
                {acc.accountType} - ****{acc.accountNumber.slice(-4)} (${acc.balance.toFixed(2)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                isActive 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                  : 'bg-dark-800 text-gray-400 hover:bg-dark-700 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-card rounded-2xl overflow-hidden border border-dark-700"
            >
              {loading ? (
                <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>
              ) : history.length === 0 ? (
                <div className="p-12 text-center text-gray-400">No transactions found for this account.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-dark-800/50 border-b border-dark-700">
                        <th className="px-6 py-4 text-sm font-medium text-gray-400">Date</th>
                        <th className="px-6 py-4 text-sm font-medium text-gray-400">Type</th>
                        <th className="px-6 py-4 text-sm font-medium text-gray-400">Amount</th>
                        <th className="px-6 py-4 text-sm font-medium text-gray-400">Balance After</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-700">
                      {history.map((tx) => (
                        <tr key={tx.id} className="hover:bg-dark-800/30 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-300">
                            {new Date(tx.timestamp).toLocaleString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              tx.transactionType === 'DEPOSIT' ? 'bg-emerald-500/10 text-emerald-400' :
                              tx.transactionType === 'WITHDRAWAL' ? 'bg-rose-500/10 text-rose-400' :
                              'bg-blue-500/10 text-blue-400'
                            }`}>
                              {tx.transactionType}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-white">
                            ${tx.amount.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-400">
                            ${tx.balanceAfterTransaction.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {activeTab !== 'history' && (
            <motion.div
              key="action"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <TransactionForm 
                type={activeTab} 
                accountId={selectedAccountId} 
                onSuccess={() => {
                  fetchAccounts();
                  setActiveTab('history');
                }} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const TransactionForm = ({ type, accountId, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(transactionSchema)
  });

  const onSubmit = async (data) => {
    if (!accountId) {
      toast.error('Please select an account first');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = { accountId: Number(accountId), amount: data.amount };
      if (type === 'transfer') {
        if (!data.targetAccountId) {
          toast.error('Target Account ID is required for transfer');
          setIsSubmitting(false);
          return;
        }
        payload.targetAccountId = Number(data.targetAccountId);
      }

      await api.post(`/transactions/${type}`, payload);
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} successful!`);
      reset();
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to process ${type}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-card max-w-lg p-8 rounded-2xl border border-dark-700">
      <h2 className="text-xl font-bold text-white mb-6 capitalize">{type} Funds</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Amount ($)</label>
          <input
            {...register('amount', { valueAsNumber: true })}
            type="number"
            step="0.01"
            className="w-full bg-dark-900 border border-dark-600 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 outline-none"
            placeholder="0.00"
          />
          {errors.amount && <p className="text-destructive text-sm mt-1">{errors.amount.message}</p>}
        </div>

        {type === 'transfer' && (
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Target Account ID</label>
            <input
              {...register('targetAccountId')}
              type="text"
              className="w-full bg-dark-900 border border-dark-600 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 outline-none"
              placeholder="Enter recipient's account ID"
            />
            {errors.targetAccountId && <p className="text-destructive text-sm mt-1">{errors.targetAccountId.message}</p>}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-primary hover:bg-primary-600 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center disabled:opacity-70 mt-4"
        >
          {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : `Confirm ${type}`}
        </button>
      </form>
    </div>
  );
};

export default Transactions;
