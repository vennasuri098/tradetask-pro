import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ShieldCheck, BookOpen, Target, Sparkles, Award, PlayCircle, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Home = () => {
  const { user } = useAuth();

  const features = [
    { title: 'Daily Trading Tasks', desc: 'Improve charting, entry setups, and trade planning with tailored exercises.', icon: Target },
    { title: 'Progress Tracking', desc: 'Monitor your stats, completion rates, and reward points dynamically.', icon: Sparkles },
    { title: 'Secure Environment', desc: 'Enjoy state-of-the-art security, email verifications, and JWT authorization.', icon: ShieldCheck },
    { title: 'Rich Learning Resources', desc: 'Access charting guidelines, tutorials, documentation, and videos.', icon: BookOpen }
  ];

  const steps = [
    'Register your account on TradeTask Pro.',
    'Verify your email address using the secure OTP code.',
    'Create your password and log in.',
    'Open the Task List tab from navigation.',
    'Read the detailed instructions and reference links carefully.',
    'Complete the required trading activities (e.g., demo chart setup).',
    'Take a screenshot of your finished work.',
    'Upload your proof file or link in the submission pane.',
    'Wait for the platform administrator to review.',
    'Check approval status and earn reward points on success!'
  ];

  const rules = [
    'Complete only assigned tasks.',
    'Do not submit fake proofs.',
    'Follow task instructions carefully.',
    'Respect platform policies.',
    'One account per user.',
    'Admin decisions are final.',
    'Misuse may result in account suspension.'
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-24 space-y-10">
      
      {/* Hero Welcome Section */}
      <section className="relative overflow-hidden rounded-3xl p-8 md:p-10 bg-gradient-to-br from-brandBlue to-indigo-900 text-white shadow-2xl">
        <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-white/10 rounded-full filter blur-xl"></div>
        <div className="relative z-10 space-y-4 max-w-2xl">
          <span className="inline-flex px-3 py-1 rounded-full bg-white/20 text-xs font-bold tracking-wider uppercase backdrop-blur-md">
            Trading Learning Hub
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">
            Welcome to TradeTask Pro, {user ? user.name : 'Trader'}!
          </h1>
          <p className="text-gray-200 text-sm md:text-base leading-relaxed font-medium">
            Our platform provides users with trading-related tasks designed to improve market knowledge, trading discipline, and practical skills. Every completed task helps users gain experience while tracking their overall progress.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/tasks"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white text-brandBlue font-bold text-sm shadow-md hover:bg-gray-100 transition-all transform active:scale-95 duration-100"
            >
              <PlayCircle className="w-4 h-4" /> Start Trading Tasks
            </Link>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-bold text-sm hover:bg-white/20 transition-all"
            >
              <Eye className="w-4 h-4" /> View Portfolio
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats Grid */}
      {user && (
        <section className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-md text-center transition-card">
            <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Completed Tasks
            </span>
            <span className="text-xl md:text-2xl font-extrabold text-brandGreen">
              {user.tasksCompleted || 0}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-md text-center transition-card">
            <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Total Points
            </span>
            <span className="text-xl md:text-2xl font-extrabold text-amber-500 flex items-center justify-center gap-1">
              <Award className="w-4 h-4 md:w-5 md:h-5 text-amber-500 shrink-0" />
              {user.rewards || 0}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-md text-center transition-card">
            <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Completion Rate
            </span>
            <span className="text-xl md:text-2xl font-extrabold text-brandBlue">
              {user.totalAssigned > 0 
                ? Math.round(((user.tasksCompleted || 0) / user.totalAssigned) * 100) 
                : 0}%
            </span>
          </div>
        </section>
      )}

      {/* Platform Features Grid */}
      <section className="space-y-4">
        <h3 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
          Platform Features
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div key={i} className="p-5 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm flex gap-4 transition-card">
                <div className="w-10 h-10 rounded-xl bg-brandBlue/10 dark:bg-brandBlue/10 flex items-center justify-center text-brandBlue shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-gray-800 dark:text-gray-100 text-sm md:text-base">
                    {feat.title}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                    {feat.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Platform Guidelines (Instructions & Rules) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Instructions */}
        <section className="p-6 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm space-y-4 transition-card">
          <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
            Instructions
          </h3>
          <ol className="space-y-3">
            {steps.map((stepMsg, idx) => (
              <li key={idx} className="flex gap-2.5 text-xs text-gray-600 dark:text-gray-300 font-medium">
                <span className="w-5 h-5 rounded-full bg-brandBlue/10 text-brandBlue flex items-center justify-center font-bold text-[10px] shrink-0">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{stepMsg}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Rules */}
        <section className="p-6 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm space-y-4 transition-card">
          <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
            Rules
          </h3>
          <ul className="space-y-3">
            {rules.map((ruleMsg, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-gray-600 dark:text-gray-300 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-brandRed mt-1.5 shrink-0 animate-pulse"></span>
                <span className="leading-relaxed">{ruleMsg}</span>
              </li>
            ))}
          </ul>
        </section>

      </div>

    </div>
  );
};
export default Home;
