import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { TaskCardSkeleton } from '../components/SkeletonLoader';
import { Search, Eye, Filter, Calendar, Clock, ExternalLink, Youtube, FileText, CheckCircle2, AlertCircle, HelpCircle, Upload, Check } from 'lucide-react';

export const TaskList = () => {
  const { apiFetch } = useAuth();
  const { showToast } = useToast();
  
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Modal / Detail Panel State
  const [selectedTask, setSelectedTask] = useState(null);
  const [proofFile, setProofFile] = useState(null);
  const [proofLink, setProofLink] = useState('');
  const [submittingProof, setSubmittingProof] = useState(false);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/api/tasks');
      if (data.success) {
        setTasks(data.tasks);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Filter tasks based on Search, Category, Difficulty, Status
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          task.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || task.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'All' || task.difficulty === selectedDifficulty.toLowerCase();
    
    // Status filter logic
    const subStatus = task.userSubmission ? task.userSubmission.status : 'not_submitted';
    const matchesStatus = selectedStatus === 'All' || 
                          (selectedStatus === 'Not Submitted' && subStatus === 'not_submitted') ||
                          (selectedStatus === 'Pending' && subStatus === 'pending') ||
                          (selectedStatus === 'Approved' && subStatus === 'approved') ||
                          (selectedStatus === 'Rejected' && subStatus === 'rejected');

    return matchesSearch && matchesCategory && matchesDifficulty && matchesStatus;
  });

  // Extract unique categories for filter dropdown
  const categories = ['All', ...new Set(tasks.map(t => t.category))];

  // Handle proof submission
  const handleSubmission = async (e) => {
    e.preventDefault();
    if (!proofFile && !proofLink) {
      showToast('Please select a file or enter a proof link', 'warning');
      return;
    }

    setSubmittingProof(true);
    try {
      const formData = new FormData();
      if (proofFile) {
        formData.append('proofFile', proofFile);
      }
      formData.append('proofLink', proofLink);

      // We use standard fetch with token since our custom apiFetch expects JSON by default
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/submissions/${selectedTask._id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Submission failed');
      }

      showToast(data.message, 'success');
      setSelectedTask(null); // Close modal
      setProofFile(null);
      setProofLink('');
      // Reload tasks list to update status
      fetchTasks();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingProof(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pb-24 space-y-6">
      
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Trading Tasks
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
          Review and complete your daily trading assignments to earn reward points.
        </p>
      </div>

      {/* Filter and Search Panel */}
      <section className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue focus:border-transparent transition-all"
            placeholder="Search tasks..."
          />
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          
          {/* Category Dropdown */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="appearance-none pr-8 pl-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs font-semibold text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-brandBlue cursor-pointer"
            >
              <option disabled>Category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <Filter className="w-3.5 h-3.5 absolute right-2.5 top-3 text-gray-400 pointer-events-none" />
          </div>

          {/* Difficulty Dropdown */}
          <div className="relative">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="appearance-none pr-8 pl-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs font-semibold text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-brandBlue cursor-pointer"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <Filter className="w-3.5 h-3.5 absolute right-2.5 top-3 text-gray-400 pointer-events-none" />
          </div>

          {/* Status Dropdown */}
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="appearance-none pr-8 pl-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs font-semibold text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-brandBlue cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Not Submitted">Not Submitted</option>
              <option value="Pending">Pending Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <Filter className="w-3.5 h-3.5 absolute right-2.5 top-3 text-gray-400 pointer-events-none" />
          </div>

        </div>
      </section>

      {/* Tasks Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TaskCardSkeleton />
          <TaskCardSkeleton />
          <TaskCardSkeleton />
          <TaskCardSkeleton />
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="text-center py-16 p-6 glass-card border-dashed">
          <HelpCircle className="w-12 h-12 mx-auto text-gray-400 mb-3" />
          <h4 className="font-bold text-gray-700 dark:text-gray-300">No tasks found</h4>
          <p className="text-xs text-gray-400 mt-1">Try adjusting your search terms or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTasks.map((task) => {
            // Difficulty color tags
            let diffColor = 'bg-emerald-500/10 text-emerald-500';
            if (task.difficulty === 'medium') diffColor = 'bg-amber-500/10 text-amber-500';
            if (task.difficulty === 'hard') diffColor = 'bg-red-500/10 text-red-500';

            // Completion status badges
            const sub = task.userSubmission;
            let statusBadge = null;
            if (sub) {
              if (sub.status === 'approved') {
                statusBadge = <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brandGreen bg-brandGreen/10 px-2.5 py-1 rounded-full"><CheckCircle2 className="w-3.5 h-3.5" /> Approved</span>;
              } else if (sub.status === 'pending') {
                statusBadge = <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brandBlue bg-brandBlue/10 px-2.5 py-1 rounded-full"><Clock className="w-3.5 h-3.5 animate-pulse" /> Pending Review</span>;
              } else if (sub.status === 'rejected') {
                statusBadge = <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brandRed bg-brandRed/10 px-2.5 py-1 rounded-full"><AlertCircle className="w-3.5 h-3.5" /> Rejected</span>;
              }
            } else {
              statusBadge = <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-400 bg-gray-100 dark:bg-darkBg px-2.5 py-1 rounded-full">Not Started</span>;
            }

            return (
              <div
                key={task._id}
                className="p-6 rounded-2xl border border-gray-100 dark:border-darkBorder bg-white dark:bg-darkCard shadow-sm flex flex-col justify-between transition-card cursor-pointer"
                onClick={() => setSelectedTask(task)}
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-brandBlue bg-brandBlue/10 px-2.5 py-1 rounded-md">
                      {task.category}
                    </span>
                    <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md ${diffColor}`}>
                      {task.difficulty}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-gray-800 dark:text-white text-base mb-2 group-hover:text-brandBlue line-clamp-1">
                    {task.title}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium mb-6 line-clamp-2">
                    {task.description}
                  </p>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-50 dark:border-darkBorder/60">
                  <div className="flex items-center gap-2">
                    {statusBadge}
                    <span className="text-[10px] text-gray-400 font-semibold hidden sm:inline">• {task.estTime || '15 mins'}</span>
                  </div>
                  <button
                    onClick={() => setSelectedTask(task)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brandBlue text-white text-xs font-bold shadow hover:bg-brandBlue/90 hover:scale-105 active:scale-95 transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" /> Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Task Details Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-darkCard border border-gray-200 dark:border-darkBorder w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="p-6 pb-4 bg-gray-50 dark:bg-darkBg/50 border-b border-gray-100 dark:border-darkBorder flex items-start justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-brandBlue bg-brandBlue/10 px-2 py-0.5 rounded mr-2">
                  {selectedTask.category}
                </span>
                <span className="text-xs font-bold text-yellow-500">
                  🪙 +{selectedTask.rewardPoints} Points
                </span>
                <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mt-1.5">
                  {selectedTask.title}
                </h3>
              </div>
              <button
                onClick={() => {
                  setSelectedTask(null);
                  setProofFile(null);
                  setProofLink('');
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-lg font-bold p-1 hover:bg-gray-100 dark:hover:bg-darkBg rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto no-scrollbar space-y-6 flex-1 text-sm text-gray-600 dark:text-gray-300 font-medium">
              
              {/* Description */}
              <div className="space-y-1.5">
                <h4 className="font-extrabold text-gray-800 dark:text-white text-xs uppercase tracking-wider">
                  Description
                </h4>
                <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                  {selectedTask.description}
                </p>
              </div>

              {/* Task Details Info Bar */}
              <div className="grid grid-cols-2 gap-4 p-3.5 bg-gray-50 dark:bg-darkBg/40 border border-gray-100 dark:border-darkBorder rounded-xl text-xs">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>Due: {new Date(selectedTask.dueDate).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>Est: {selectedTask.estTime || '15 mins'}</span>
                </div>
              </div>

              {/* Step Steps */}
              {selectedTask.steps && selectedTask.steps.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-extrabold text-gray-800 dark:text-white text-xs uppercase tracking-wider">
                    Task Steps
                  </h4>
                  <ol className="space-y-2">
                    {selectedTask.steps.map((step, idx) => (
                      <li key={idx} className="flex gap-2 text-xs">
                        <span className="font-bold text-brandBlue">{idx + 1}.</span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Links Section */}
              {selectedTask.links && Object.values(selectedTask.links).some(v => v) && (
                <div className="space-y-2">
                  <h4 className="font-extrabold text-gray-800 dark:text-white text-xs uppercase tracking-wider">
                    Resources & Reference Links
                  </h4>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {selectedTask.links.website && (
                      <a href={selectedTask.links.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-darkBg text-xs transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" /> Website
                      </a>
                    )}
                    {selectedTask.links.tradingPlatform && (
                      <a href={selectedTask.links.tradingPlatform} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-darkBg text-xs transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" /> Trading Platform
                      </a>
                    )}
                    {selectedTask.links.youtubeTutorial && (
                      <a href={selectedTask.links.youtubeTutorial} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-500 text-xs transition-colors">
                        <Youtube className="w-3.5 h-3.5" /> YouTube Tutorial
                      </a>
                    )}
                    {selectedTask.links.pdfLink && (
                      <a href={selectedTask.links.pdfLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 text-amber-500 text-xs transition-colors">
                        <FileText className="w-3.5 h-3.5" /> PDF Guide
                      </a>
                    )}
                    {selectedTask.links.docLink && (
                      <a href={selectedTask.links.docLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-darkBg text-xs transition-colors">
                        <FileText className="w-3.5 h-3.5" /> Documentation
                      </a>
                    )}
                    {selectedTask.links.googleForm && (
                      <a href={selectedTask.links.googleForm} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-darkBg text-xs transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" /> Google Form
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Submission Area */}
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-4">
                <h4 className="font-extrabold text-gray-800 dark:text-white text-xs uppercase tracking-wider">
                  Submission Status
                </h4>

                {/* If approved */}
                {selectedTask.userSubmission && selectedTask.userSubmission.status === 'approved' && (
                  <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex gap-3 items-start">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="font-bold">Task Completed & Approved</p>
                      <p className="text-[11px] text-gray-400 mt-0.5">Points awarded: +{selectedTask.userSubmission.rewardPoints} pts</p>
                      {selectedTask.userSubmission.feedback && (
                        <p className="mt-2 text-gray-500 bg-emerald-500/10 p-2.5 rounded-lg">
                          <strong>Admin Feedback:</strong> {selectedTask.userSubmission.feedback}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* If pending */}
                {selectedTask.userSubmission && selectedTask.userSubmission.status === 'pending' && (
                  <div className="p-4 rounded-2xl bg-brandBlue/5 border border-brandBlue/20 text-brandBlue text-xs flex gap-3 items-start">
                    <Clock className="w-5 h-5 shrink-0 animate-pulse" />
                    <div>
                      <p className="font-bold">Submission Pending Review</p>
                      <p className="text-[11px] text-gray-400 mt-0.5">Submitted on: {new Date(selectedTask.userSubmission.submittedAt).toLocaleDateString()}</p>
                      {selectedTask.userSubmission.proofLink && (
                        <p className="text-[11px] text-gray-500 mt-1 truncate">Proof link: {selectedTask.userSubmission.proofLink}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* If rejected or not submitted yet */}
                {(!selectedTask.userSubmission || selectedTask.userSubmission.status === 'rejected') && (
                  <form onSubmit={handleSubmission} className="space-y-4">
                    {selectedTask.userSubmission && selectedTask.userSubmission.status === 'rejected' && (
                      <div className="p-4 rounded-2xl bg-brandRed/5 border border-brandRed/20 text-brandRed text-xs flex gap-3 items-start mb-2">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <div>
                          <p className="font-bold">Submission Rejected</p>
                          <p className="mt-1 bg-brandRed/10 p-2.5 rounded-lg text-gray-500">
                            <strong>Feedback:</strong> {selectedTask.userSubmission.feedback || 'Please review guidelines.'}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-2">You can upload new proof below to resubmit.</p>
                        </div>
                      </div>
                    )}

                    {/* Proof File selector */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        Upload Screenshot / PDF proof (Max 5MB)
                      </label>
                      <div className="relative border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-xl hover:border-brandBlue dark:hover:border-brandBlue transition-colors p-4 flex flex-col items-center justify-center cursor-pointer">
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.pdf"
                          onChange={(e) => setProofFile(e.target.files[0])}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                        <Upload className="w-6 h-6 text-gray-400 mb-1.5" />
                        <span className="text-xs text-gray-500">
                          {proofFile ? proofFile.name : 'Choose file or drag & drop'}
                        </span>
                        <span className="text-[10px] text-gray-400 mt-0.5">PNG, JPG, or PDF</span>
                      </div>
                    </div>

                    {/* Proof Link */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        Or provide Proof Link (e.g. TradingView chart link)
                      </label>
                      <input
                        type="url"
                        value={proofLink}
                        onChange={(e) => setProofLink(e.target.value)}
                        className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue"
                        placeholder="https://www.tradingview.com/x/..."
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={submittingProof}
                      className="w-full flex justify-center items-center py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-brandBlue hover:bg-brandBlue/90 disabled:opacity-50 transition-all transform active:scale-95 duration-100"
                    >
                      {submittingProof ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                          Submitting Proof...
                        </>
                      ) : (
                        'Submit Task Proof'
                      )}
                    </button>
                  </form>
                )}

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};
export default TaskList;
