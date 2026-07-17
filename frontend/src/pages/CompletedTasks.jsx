import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { CheckCircle2, Clock, AlertCircle, Award, Search, ArrowUpDown, MessageSquare } from 'lucide-react';

export const CompletedTasks = () => {
  const { apiFetch } = useAuth();
  const { showToast } = useToast();

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, rewards_desc, rewards_asc

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/api/submissions/my');
      if (data.success) {
        setSubmissions(data.submissions);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  // Calculate statistics
  const approvedCount = submissions.filter(s => s.status === 'approved').length;
  const pendingCount = submissions.filter(s => s.status === 'pending').length;
  const rejectedCount = submissions.filter(s => s.status === 'rejected').length;
  const totalRewards = submissions
    .filter(s => s.status === 'approved')
    .reduce((sum, s) => sum + (s.rewardPoints || 0), 0);

  // Filter and sort submissions
  const filteredSubmissions = submissions
    .filter(sub => {
      const matchesSearch = sub.taskTitle.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All' || sub.status === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.submittedAt) - new Date(a.submittedAt);
      if (sortBy === 'oldest') return new Date(a.submittedAt) - new Date(b.submittedAt);
      if (sortBy === 'rewards_desc') return b.rewardPoints - a.rewardPoints;
      if (sortBy === 'rewards_asc') return a.rewardPoints - b.rewardPoints;
      return 0;
    });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-24 space-y-6">
      
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Tasks History & Completed
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
          Check status of submissions, view feedback, and monitor your score.
        </p>
      </div>

      {/* Statistics Cards */}
      <section className="grid grid-cols-2 md:grid-cols-5 gap-4">
        
        {/* Total Submissions */}
        <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Total Submitted</span>
          <span className="text-xl font-extrabold text-gray-800 dark:text-white">{submissions.length}</span>
        </div>

        {/* Approved */}
        <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center">
          <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider block mb-1">Approved</span>
          <span className="text-xl font-extrabold text-brandGreen">{approvedCount}</span>
        </div>

        {/* Pending */}
        <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center">
          <span className="text-[10px] font-bold text-brandBlue uppercase tracking-wider block mb-1">Pending Review</span>
          <span className="text-xl font-extrabold text-brandBlue">{pendingCount}</span>
        </div>

        {/* Rejected */}
        <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center">
          <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider block mb-1">Rejected</span>
          <span className="text-xl font-extrabold text-brandRed">{rejectedCount}</span>
        </div>

        {/* Total Rewards */}
        <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center col-span-2 md:col-span-1">
          <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider block mb-1">Points Earned</span>
          <span className="text-xl font-extrabold text-amber-500 flex items-center justify-center gap-0.5">
            <Award className="w-4 h-4 text-amber-500" />
            {totalRewards}
          </span>
        </div>

      </section>

      {/* Filter and Sort Panel */}
      <section className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm flex flex-col sm:flex-row gap-3">
        
        {/* Search */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-9 pr-3 py-1.5 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue focus:border-transparent transition-all"
            placeholder="Search completed tasks..."
          />
        </div>

        <div className="flex gap-2">
          {/* Status Filter */}
          <div className="relative flex-1 sm:flex-initial">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none pr-8 pl-3 py-1.5 w-full border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs font-semibold text-gray-700 dark:text-gray-300 focus:outline-none cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>
            <ArrowUpDown className="w-3.5 h-3.5 absolute right-2.5 top-2.5 text-gray-400 pointer-events-none" />
          </div>

          {/* Sort Selection */}
          <div className="relative flex-1 sm:flex-initial">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none pr-8 pl-3 py-1.5 w-full border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs font-semibold text-gray-700 dark:text-gray-300 focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest Date</option>
              <option value="oldest">Oldest Date</option>
              <option value="rewards_desc">Rewards: High to Low</option>
              <option value="rewards_asc">Rewards: Low to High</option>
            </select>
            <ArrowUpDown className="w-3.5 h-3.5 absolute right-2.5 top-2.5 text-gray-400 pointer-events-none" />
          </div>
        </div>

      </section>

      {/* Submissions List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-white dark:bg-darkCard rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <div className="text-center py-12 p-6 glass-card">
          <Clock className="w-10 h-10 mx-auto text-gray-400 mb-2" />
          <h4 className="font-bold text-gray-700 dark:text-gray-300">No submissions found</h4>
          <p className="text-xs text-gray-400 mt-1">Start by completing a task from the Task List.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSubmissions.map((sub) => {
            let Icon = Clock;
            let iconColor = 'text-brandBlue bg-brandBlue/10 border-brandBlue/20';
            let label = 'Pending Review';

            if (sub.status === 'approved') {
              Icon = CheckCircle2;
              iconColor = 'text-brandGreen bg-brandGreen/10 border-brandGreen/20';
              label = 'Approved';
            } else if (sub.status === 'rejected') {
              Icon = AlertCircle;
              iconColor = 'text-brandRed bg-brandRed/10 border-brandRed/20';
              label = 'Rejected';
            }

            return (
              <div
                key={sub._id}
                className="p-5 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm space-y-3.5 transition-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${iconColor}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-gray-800 dark:text-gray-100 leading-snug">
                        {sub.taskTitle}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                        Submitted: {new Date(sub.submittedAt).toLocaleDateString()} {new Date(sub.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      🪙 {sub.rewardPoints} pts
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${sub.status === 'approved' ? 'text-brandGreen bg-brandGreen/10' : sub.status === 'rejected' ? 'text-brandRed bg-brandRed/10' : 'text-brandBlue bg-brandBlue/10'}`}>
                      {label}
                    </span>
                  </div>
                </div>

                {/* Proof Link or File display */}
                {(sub.proofLink || sub.proofFile) && (
                  <div className="text-xs p-2.5 bg-gray-50 dark:bg-darkBg/50 border border-gray-100 dark:border-darkBorder/60 rounded-xl flex flex-wrap gap-x-4 gap-y-1">
                    {sub.proofLink && (
                      <span className="truncate max-w-xs text-gray-400 font-semibold">
                        Proof Link:{' '}
                        <a href={sub.proofLink} target="_blank" rel="noreferrer" className="text-brandBlue hover:underline font-bold">
                          {sub.proofLink}
                        </a>
                      </span>
                    )}
                    {sub.proofFile && (
                      <span className="text-gray-400 font-semibold">
                        Attachment:{' '}
                        <a href={sub.proofFile} target="_blank" rel="noreferrer" className="text-brandBlue hover:underline font-bold">
                          Download Proof File
                        </a>
                      </span>
                    )}
                  </div>
                )}

                {/* Feedback / Admin Remarks */}
                {sub.feedback && (
                  <div className="p-3 bg-amber-500/5 border border-amber-500/15 rounded-xl flex gap-2.5 items-start text-xs text-amber-800 dark:text-amber-300 font-medium">
                    <MessageSquare className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                    <div>
                      <span className="font-bold block mb-0.5">Admin Remarks</span>
                      <p className="text-gray-500 dark:text-gray-400 text-[11px] leading-relaxed">
                        "{sub.feedback}"
                      </p>
                    </div>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
export default CompletedTasks;
