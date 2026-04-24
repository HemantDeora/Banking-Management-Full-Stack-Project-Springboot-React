import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ShieldCheck, Zap, Globe, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="flex flex-col items-center justify-center pt-32 pb-20 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-3xl z-10"
      >
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-foreground">
          Banking for the <br />
          <span className="gradient-text">Digital Era</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
          Experience seamless financial management with NexusBank. Secure, fast, and globally accessible premium banking services tailored for you.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            to="/register" 
            className="flex items-center gap-2 bg-primary hover:bg-primary-600 text-white px-8 py-4 rounded-xl font-medium text-lg transition-all shadow-[0_0_20px_rgba(124,58,237,0.3)] hover:shadow-[0_0_30px_rgba(124,58,237,0.5)]"
          >
            Get Started <ArrowRight className="w-5 h-5" />
          </Link>
          <Link 
            to="/login" 
            className="flex items-center gap-2 bg-dark-800 hover:bg-dark-700 text-white px-8 py-4 rounded-xl font-medium text-lg transition-colors border border-dark-600"
          >
            Sign In
          </Link>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl mt-32 z-10"
      >
        <FeatureCard 
          icon={<ShieldCheck className="w-8 h-8 text-emerald-400" />}
          title="Bank-Grade Security"
          description="Your assets are protected with state-of-the-art encryption and continuous monitoring."
        />
        <FeatureCard 
          icon={<Zap className="w-8 h-8 text-amber-400" />}
          title="Instant Transactions"
          description="Transfer funds globally in milliseconds with our optimized infrastructure."
        />
        <FeatureCard 
          icon={<Globe className="w-8 h-8 text-blue-400" />}
          title="Global Access"
          description="Access your accounts and manage your wealth from anywhere in the world, 24/7."
        />
      </motion.div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <div className="glass-card p-6 rounded-2xl hover:-translate-y-2 transition-transform duration-300">
    <div className="w-14 h-14 rounded-xl bg-dark-800/50 flex items-center justify-center mb-6 border border-dark-600">
      {icon}
    </div>
    <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
    <p className="text-gray-400 leading-relaxed">{description}</p>
  </div>
);

export default LandingPage;
