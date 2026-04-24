import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import api from '../../api/axios';
import { toast } from 'react-toastify';
import { Calculator, Loader2, PieChart } from 'lucide-react';
import { motion } from 'motion/react';

const loanSchema = z.object({
  principalAmount: z.number().positive('Principal must be positive'),
  interestRate: z.number().positive('Interest rate must be positive'),
  tenureMonths: z.number().int().positive('Tenure must be positive months'),
});

const LoanCalculator = () => {
  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loanSchema),
    defaultValues: {
      principalAmount: 10000,
      interestRate: 10.5,
      tenureMonths: 24,
    }
  });

  const onSubmit = async (data) => {
    setIsCalculating(true);
    try {
      const response = await api.post('/loans/calculate-emi', data);
      setResult(response.data.data);
      toast.success('EMI calculated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to calculate EMI');
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
          <Calculator className="w-8 h-8 text-primary" /> Loan EMI Calculator
        </h1>
        <p className="text-gray-400 mt-2">Plan your finances by calculating your estimated monthly payments.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Calculator Form */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-8 rounded-2xl border border-dark-700"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Principal Amount ($)</label>
              <input
                {...register('principalAmount', { valueAsNumber: true })}
                type="number"
                className="w-full bg-dark-900 border border-dark-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                placeholder="e.g. 50000"
              />
              {errors.principalAmount && <p className="text-destructive text-sm mt-1">{errors.principalAmount.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Annual Interest Rate (%)</label>
              <input
                {...register('interestRate', { valueAsNumber: true })}
                type="number"
                step="0.1"
                className="w-full bg-dark-900 border border-dark-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                placeholder="e.g. 10.5"
              />
              {errors.interestRate && <p className="text-destructive text-sm mt-1">{errors.interestRate.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Tenure (Months)</label>
              <input
                {...register('tenureMonths', { valueAsNumber: true })}
                type="number"
                className="w-full bg-dark-900 border border-dark-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                placeholder="e.g. 60"
              />
              {errors.tenureMonths && <p className="text-destructive text-sm mt-1">{errors.tenureMonths.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isCalculating}
              className="w-full bg-primary hover:bg-primary-600 text-white font-medium py-3.5 rounded-xl transition-all shadow-[0_0_15px_rgba(124,58,237,0.2)] hover:shadow-[0_0_25px_rgba(124,58,237,0.4)] flex items-center justify-center disabled:opacity-70 mt-4"
            >
              {isCalculating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Calculate EMI'}
            </button>
          </form>
        </motion.div>

        {/* Results Display */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-8 rounded-2xl border border-dark-700 flex flex-col justify-center items-center text-center relative overflow-hidden"
        >
          {!result ? (
            <div className="flex flex-col items-center text-gray-500">
              <PieChart className="w-16 h-16 mb-4 opacity-50" />
              <p>Enter loan details to view calculation results.</p>
            </div>
          ) : (
            <div className="w-full space-y-8">
              {/* Decorative background */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -z-10"></div>
              
              <div>
                <p className="text-sm font-medium text-gray-400 uppercase tracking-widest mb-2">Monthly EMI</p>
                <h2 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">
                  ${result.emi.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-8 border-t border-dark-700">
                <div className="bg-dark-800/50 p-4 rounded-xl border border-dark-600/50">
                  <p className="text-sm text-gray-400 mb-1">Total Interest</p>
                  <p className="text-xl font-bold text-white">
                    ${result.totalInterest.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="bg-dark-800/50 p-4 rounded-xl border border-dark-600/50">
                  <p className="text-sm text-gray-400 mb-1">Total Payment</p>
                  <p className="text-xl font-bold text-white">
                    ${result.totalPayment.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default LoanCalculator;
