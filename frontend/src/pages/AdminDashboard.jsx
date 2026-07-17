import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { LayoutDashboard, ListTodo, ClipboardCheck, Users, Plus, Edit2, Trash2, ShieldAlert, Award, Calendar, Check, X, FileText, ExternalLink, Link2, Eye, EyeOff, Loader2 } from 'lucide-react';

export const AdminDashboard = () => {
  const { apiFetch } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview'); // overview, tasks, reviews, users
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalTasks: 0,
    pendingTasks: 0,
    approvedTasks: 0,
    rejectedTasks: 0
  });

  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [users, setUsers] = useState([]);

  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Search/Filter states
  const [userSearch, setUserSearch] = useState('');

  // Modals state
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null); // If not null, we are editing
  const [showPassModal, setShowPassModal] = useState(null); // User ID if active
  const [showReviewModal, setShowReviewModal] = useState(null); // Submission object if active

  // Task Form State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskCategory, setTaskCategory] = useState('');
  const [taskDifficulty, setTaskDifficulty] = useState('easy');
  const [taskRewards, setTaskRewards] = useState(100);
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskEstTime, setTaskEstTime] = useState('15 mins');
  const [taskSteps, setTaskSteps] = useState(''); // Textarea split by newlines
  const [linkWebsite, setLinkWebsite] = useState('');
  const [linkPlatform, setLinkPlatform] = useState('');
  const [linkYoutube, setLinkYoutube] = useState('');
  const [linkDoc, setLinkDoc] = useState('');
  const [linkPdf, setLinkPdf] = useState('');
  const [linkGoogleForm, setLinkGoogleForm] = useState('');
  const [submittingTask, setSubmittingTask] = useState(false);

  // Password Reset Form State
  const [resetPassVal, setResetPassVal] = useState('');
  const [submittingPass, setSubmittingPass] = useState(false);

  // Review Submission Form State
  const [reviewStatus, setReviewStatus] = useState('approved'); // approved / rejected
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchStats = async () => {
    try {
      setLoadingStats(true);
      const data = await apiFetch('/api/admin/stats');
      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchTasks = async () => {
    try {
      setLoadingTasks(true);
      const data = await apiFetch('/api/tasks');
      if (data.success) {
        setTasks(data.tasks);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingTasks(false);
    }
  };

  const fetchSubmissions = async () => {
    try {
      setLoadingReviews(true);
      const data = await apiFetch('/api/admin/submissions');
      if (data.success) {
        setSubmissions(data.submissions);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingReviews(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const query = userSearch ? `?search=${userSearch}` : '';
      const data = await apiFetch(`/api/admin/users${query}`);
      if (data.success) {
        setUsers(data.users);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'overview') fetchStats();
    if (activeTab === 'tasks') fetchTasks();
    if (activeTab === 'reviews') fetchSubmissions();
    if (activeTab === 'users') fetchUsers();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'users') {
      const delayDebounce = setTimeout(fetchUsers, 400);
      return () => clearTimeout(delayDebounce);
    }
  }, [userSearch]);

  // Open Task Modal for Create
  const handleOpenCreateTask = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskDesc('');
    setTaskCategory('Technical Analysis');
    setTaskDifficulty('easy');
    setTaskRewards(100);
    setTaskDueDate('');
    setTaskEstTime('15 mins');
    setTaskSteps('');
    setLinkWebsite('');
    setLinkPlatform('');
    setLinkYoutube('');
    setLinkDoc('');
    setLinkPdf('');
    setLinkGoogleForm('');
    setShowTaskModal(true);
  };

  // Open Task Modal for Edit
  const handleOpenEditTask = (task) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDesc(task.description);
    setTaskCategory(task.category);
    setTaskDifficulty(task.difficulty);
    setTaskRewards(task.rewardPoints);
    setTaskDueDate(task.dueDate ? new Date(task.dueDate).toISOString().substring(0, 10) : '');
    setTaskEstTime(task.estTime);
    setTaskSteps(task.steps ? task.steps.join('\n') : '');
    setLinkWebsite(task.links?.website || '');
    setLinkPlatform(task.links?.tradingPlatform || '');
    setLinkYoutube(task.links?.youtubeTutorial || '');
    setLinkDoc(task.links?.docLink || '');
    setLinkPdf(task.links?.pdfLink || '');
    setLinkGoogleForm(task.links?.googleForm || '');
    setShowTaskModal(true);
  };

  // Handle Task Submit (Create / Edit)
  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskTitle || !taskDesc || !taskCategory || !taskRewards || !taskDueDate) {
      showToast('Please fill in all required fields', 'warning');
      return;
    }

    setSubmittingTask(true);
    const stepsArray = taskSteps.split('\n').map(s => s.trim()).filter(s => s);
    const links = {
      website: linkWebsite,
      tradingPlatform: linkPlatform,
      youtubeTutorial: linkYoutube,
      docLink: linkDoc,
      pdfLink: linkPdf,
      googleForm: linkGoogleForm
    };

    const taskData = {
      title: taskTitle,
      description: taskDesc,
      category: taskCategory,
      difficulty: taskDifficulty,
      rewardPoints: Number(taskRewards),
      dueDate: new Date(taskDueDate),
      estTime: taskEstTime,
      steps: stepsArray,
      links
    };

    try {
      let data;
      if (editingTask) {
        // Edit Mode
        data = await apiFetch(`/api/tasks/${editingTask._id}`, {
          method: 'PUT',
          body: JSON.stringify(taskData)
        });
      } else {
        // Create Mode
        data = await apiFetch('/api/tasks', {
          method: 'POST',
          body: JSON.stringify(taskData)
        });
      }

      if (data.success) {
        showToast(data.message, 'success');
        setShowTaskModal(false);
        fetchTasks();
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingTask(false);
    }
  };

  // Delete Task
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task? All user submissions for this task will be permanently deleted.')) {
      return;
    }

    try {
      const data = await apiFetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
      if (data.success) {
        showToast(data.message, 'success');
        fetchTasks();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Suspend/Activate User
  const handleToggleUserStatus = async (user) => {
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    if (!window.confirm(`Are you sure you want to change this user's status to ${newStatus}?`)) {
      return;
    }

    try {
      const data = await apiFetch(`/api/admin/users/${user._id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      if (data.success) {
        showToast(data.message, 'success');
        fetchUsers();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Reset Password
  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetPassVal || resetPassVal.length < 6) {
      showToast('Password must be at least 6 characters', 'warning');
      return;
    }

    setSubmittingPass(true);
    try {
      const data = await apiFetch(`/api/admin/users/${showPassModal}/reset-password`, {
        method: 'PUT',
        body: JSON.stringify({ password: resetPassVal })
      });
      if (data.success) {
        showToast(data.message, 'success');
        setShowPassModal(null);
        setResetPassVal('');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingPass(false);
    }
  };

  // Delete User
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? All their submissions and profile history will be permanently wiped.')) {
      return;
    }

    try {
      const data = await apiFetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
      if (data.success) {
        showToast(data.message, 'success');
        fetchUsers();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Submit Review (Approve/Reject)
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (reviewStatus === 'rejected' && !reviewFeedback) {
      showToast('Please provide feedback comments for rejection', 'warning');
      return;
    }

    setSubmittingReview(true);
    try {
      const data = await apiFetch(`/api/admin/submissions/${showReviewModal._id}/review`, {
        method: 'PUT',
        body: JSON.stringify({ status: reviewStatus, feedback: reviewFeedback })
      });
      if (data.success) {
        showToast(data.message, 'success');
        setShowReviewModal(null);
        setReviewFeedback('');
        fetchSubmissions();
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-24 space-y-6">
      
      {/* Dashboard Top Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-2">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Admin Management Portal
          </h2>
          <p className="text-xs text-gray-400 font-medium">Control system settings, review proof files, and manage accounts.</p>
        </div>

        <div className="flex border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden text-xs font-bold divide-x divide-gray-200 dark:divide-gray-800 shadow-sm bg-white dark:bg-darkCard">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-1 px-4 py-2.5 transition-all ${
              activeTab === 'overview' ? 'bg-brandBlue text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-darkBg'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> Overview
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-1 px-4 py-2.5 transition-all ${
              activeTab === 'tasks' ? 'bg-brandBlue text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-darkBg'
            }`}
          >
            <ListTodo className="w-4 h-4" /> Tasks
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`flex items-center gap-1 px-4 py-2.5 transition-all ${
              activeTab === 'reviews' ? 'bg-brandBlue text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-darkBg'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" /> Reviews
            {submissions.filter(s => s.status === 'pending').length > 0 && (
              <span className="w-2.5 h-2.5 bg-brandRed rounded-full animate-pulse ml-0.5"></span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-1 px-4 py-2.5 transition-all ${
              activeTab === 'users' ? 'bg-brandBlue text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-darkBg'
            }`}
          >
            <Users className="w-4 h-4" /> Users
          </button>
        </div>
      </div>

      {/* Tab Panel Content */}
      
      {/* 1. TAB: OVERVIEW STATS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {loadingStats ? (
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-20 bg-white dark:bg-darkCard rounded-2xl animate-pulse"></div>)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Total Users</span>
                <span className="text-xl font-extrabold text-gray-800 dark:text-white">{stats.totalUsers}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center">
                <span className="text-[10px] font-bold text-brandGreen uppercase tracking-wider block mb-1">Active Users</span>
                <span className="text-xl font-extrabold text-brandGreen">{stats.activeUsers}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Total Tasks</span>
                <span className="text-xl font-extrabold text-gray-800 dark:text-white">{stats.totalTasks}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center">
                <span className="text-[10px] font-bold text-brandBlue uppercase tracking-wider block mb-1">Pending Review</span>
                <span className="text-xl font-extrabold text-brandBlue">{stats.pendingTasks}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center">
                <span className="text-[10px] font-bold text-brandGreen uppercase tracking-wider block mb-1">Approved Tasks</span>
                <span className="text-xl font-extrabold text-brandGreen">{stats.approvedTasks}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center">
                <span className="text-[10px] font-bold text-brandRed uppercase tracking-wider block mb-1">Rejected Tasks</span>
                <span className="text-xl font-extrabold text-brandRed">{stats.rejectedTasks}</span>
              </div>
            </div>
          )}

          {/* Quick Analytics info panels */}
          <div className="p-6 rounded-3xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white mb-2">Welcome to your Admin Panel</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
              From this portal, you can define new trading learning exercises, review uploaded charts or PDF position-sizing documentations submitted by users, and toggle user accounts suspension states when needed.
            </p>
          </div>
        </div>
      )}

      {/* 2. TAB: TASK LIST MANAGEMENT */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Active Task Definitions</h3>
            <button
              onClick={handleOpenCreateTask}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brandBlue text-white text-xs font-bold shadow hover:bg-brandBlue/90 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" /> Create Task
            </button>
          </div>

          {loadingTasks ? (
            <div className="h-40 bg-white dark:bg-darkCard rounded-2xl animate-pulse"></div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-10 glass-card">
              <span className="text-xs text-gray-400 font-semibold">No tasks defined yet. Add one to assign users.</span>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-darkBorder shadow-sm bg-white dark:bg-darkCard">
              <table className="w-full border-collapse text-left text-xs font-medium">
                <thead className="bg-gray-50 dark:bg-darkBg/60 text-gray-500 dark:text-gray-400 uppercase text-[10px] font-bold">
                  <tr>
                    <th className="p-4">Title</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Difficulty</th>
                    <th className="p-4">Rewards</th>
                    <th className="p-4">Due Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-200">
                  {tasks.map((task) => (
                    <tr key={task._id} className="hover:bg-gray-50/50 dark:hover:bg-darkBg/20 transition-colors">
                      <td className="p-4 font-bold max-w-xs truncate">{task.title}</td>
                      <td className="p-4">{task.category}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${task.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-500' : task.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'}`}>
                          {task.difficulty}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-amber-500">🪙 {task.rewardPoints} pts</td>
                      <td className="p-4">{new Date(task.dueDate).toLocaleDateString()}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${task.status === 'open' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="p-4 text-right flex items-center justify-end gap-2.5">
                        <button
                          onClick={() => handleOpenEditTask(task)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-brandBlue hover:bg-gray-100 dark:hover:bg-darkBg transition-colors"
                          title="Edit Task"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-brandRed hover:bg-gray-100 dark:hover:bg-darkBg transition-colors"
                          title="Delete Task"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. TAB: REVIEWS SUBMISSION QUEUE */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Submission Verification Queue</h3>

          {loadingReviews ? (
            <div className="h-40 bg-white dark:bg-darkCard rounded-2xl animate-pulse"></div>
          ) : submissions.length === 0 ? (
            <div className="text-center py-10 glass-card">
              <span className="text-xs text-gray-400 font-semibold">No user submissions made yet.</span>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-darkBorder shadow-sm bg-white dark:bg-darkCard">
              <table className="w-full border-collapse text-left text-xs font-medium">
                <thead className="bg-gray-50 dark:bg-darkBg/60 text-gray-500 dark:text-gray-400 uppercase text-[10px] font-bold">
                  <tr>
                    <th className="p-4">User</th>
                    <th className="p-4">Task</th>
                    <th className="p-4">Submitted Date</th>
                    <th className="p-4">Proof Link / File</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-200">
                  {submissions.map((sub) => (
                    <tr key={sub._id} className="hover:bg-gray-50/50 dark:hover:bg-darkBg/20 transition-colors">
                      <td className="p-4">
                        <span className="font-bold block">{sub.userName}</span>
                        <span className="text-[10px] text-gray-400">{sub.userEmail}</span>
                      </td>
                      <td className="p-4 font-semibold">{sub.taskTitle}</td>
                      <td className="p-4">{new Date(sub.submittedAt).toLocaleDateString()}</td>
                      <td className="p-4">
                        <div className="flex flex-col gap-0.5 max-w-[140px]">
                          {sub.proofLink && (
                            <a href={sub.proofLink} target="_blank" rel="noreferrer" className="text-brandBlue hover:underline flex items-center gap-1 font-bold truncate">
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" /> Link
                            </a>
                          )}
                          {sub.proofFile && (
                            <a href={sub.proofFile} target="_blank" rel="noreferrer" className="text-brandBlue hover:underline flex items-center gap-1 font-bold truncate">
                              <FileText className="w-3.5 h-3.5 shrink-0" /> View Attachment
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${sub.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' : sub.status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-brandBlue/10 text-brandBlue animate-pulse'}`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {sub.status === 'pending' ? (
                          <button
                            onClick={() => {
                              setShowReviewModal(sub);
                              setReviewStatus('approved');
                              setReviewFeedback('');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brandBlue text-white text-[10px] font-bold shadow hover:bg-brandBlue/90 hover:scale-105 transition-all"
                          >
                            Review Submission
                          </button>
                        ) : (
                          <span className="text-[10px] text-gray-400 font-semibold">Reviewed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 4. TAB: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Registered Users</h3>
            <div className="relative w-full sm:max-w-xs">
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="block w-full pl-3 pr-3 py-1.5 border border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-darkBg text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue"
                placeholder="Search by name or email..."
              />
            </div>
          </div>

          {loadingUsers ? (
            <div className="h-40 bg-white dark:bg-darkCard rounded-2xl animate-pulse"></div>
          ) : users.length === 0 ? (
            <div className="text-center py-10 glass-card">
              <span className="text-xs text-gray-400 font-semibold">No users matching search criteria.</span>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-darkBorder shadow-sm bg-white dark:bg-darkCard">
              <table className="w-full border-collapse text-left text-xs font-medium">
                <thead className="bg-gray-50 dark:bg-darkBg/60 text-gray-500 dark:text-gray-400 uppercase text-[10px] font-bold">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Mobile</th>
                    <th className="p-4">Completed</th>
                    <th className="p-4">Points</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-200">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-gray-50/50 dark:hover:bg-darkBg/20 transition-colors">
                      <td className="p-4 font-bold">{u.name}</td>
                      <td className="p-4">{u.email}</td>
                      <td className="p-4">{u.mobile || '-'}</td>
                      <td className="p-4 font-bold text-brandBlue">{u.tasksCompleted} / {u.totalAssigned}</td>
                      <td className="p-4 font-extrabold text-amber-500">🪙 {u.rewards} pts</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${u.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500 animate-pulse'}`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="p-4 text-right flex items-center justify-end gap-2.5">
                        <button
                          onClick={() => handleToggleUserStatus(u)}
                          className={`p-1.5 rounded-lg border text-[10px] font-bold transition-colors ${
                            u.status === 'active' 
                              ? 'border-red-500/30 text-red-500 hover:bg-red-500/10' 
                              : 'border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10'
                          }`}
                        >
                          {u.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          onClick={() => setShowPassModal(u._id)}
                          className="px-2 py-1 border border-gray-200 dark:border-gray-800 rounded-lg text-gray-400 hover:text-gray-200 text-[10px] font-bold transition-colors"
                        >
                          Reset Pass
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-brandRed hover:bg-gray-100 dark:hover:bg-darkBg transition-colors"
                          title="Delete User Account"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL: CREATE / EDIT TASK */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-darkCard border border-gray-200 dark:border-darkBorder w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="p-6 pb-4 bg-gray-50 dark:bg-darkBg/50 border-b border-gray-100 dark:border-darkBorder flex items-center justify-between">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                {editingTask ? 'Edit Task Specifications' : 'Define New Trading Task'}
              </h3>
              <button onClick={() => setShowTaskModal(false)} className="text-gray-400 hover:text-gray-200 font-bold p-1">✕</button>
            </div>

            <form onSubmit={handleTaskSubmit} className="p-6 overflow-y-auto no-scrollbar space-y-4 flex-1 text-xs font-semibold text-gray-700 dark:text-gray-300">
              
              {/* Title & Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Task Title *</label>
                  <input
                    type="text"
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none"
                    placeholder="e.g. Draw Support Lines"
                  />
                </div>
                <div>
                  <label className="block mb-1">Category *</label>
                  <input
                    type="text"
                    required
                    value={taskCategory}
                    onChange={(e) => setTaskCategory(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none"
                    placeholder="e.g. Technical Analysis"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block mb-1">Task Description *</label>
                <textarea
                  required
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none h-20 resize-none"
                  placeholder="Explain what the user needs to achieve..."
                />
              </div>

              {/* Difficulty & Rewards & Est Time & Due Date */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Difficulty</label>
                  <select
                    value={taskDifficulty}
                    onChange={(e) => setTaskDifficulty(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1">Reward Points *</label>
                  <input
                    type="number"
                    required
                    value={taskRewards}
                    onChange={(e) => setTaskRewards(Number(e.target.value))}
                    className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1">Due Date *</label>
                  <input
                    type="date"
                    required
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1">Est Completion Time</label>
                  <input
                    type="text"
                    value={taskEstTime}
                    onChange={(e) => setTaskEstTime(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none"
                    placeholder="e.g. 15 mins"
                  />
                </div>
              </div>

              {/* Task Steps */}
              <div>
                <label className="block mb-1">Detailed Steps (one instruction per line)</label>
                <textarea
                  value={taskSteps}
                  onChange={(e) => setTaskSteps(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-gray-900 dark:text-white focus:outline-none h-20 resize-none font-sans"
                  placeholder="Step 1: Open website&#10;Step 2: Take screenshot"
                />
              </div>

              {/* Links section */}
              <div className="space-y-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                <span className="block font-extrabold uppercase tracking-wider text-[10px] text-brandBlue">Attach Links (Optional)</span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block mb-1 text-[10px]">Website Link</label>
                    <input
                      type="url"
                      value={linkWebsite}
                      onChange={(e) => setLinkWebsite(e.target.value)}
                      className="block w-full px-2.5 py-1.5 border border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-darkBg text-[11px]"
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[10px]">Trading Platform Link</label>
                    <input
                      type="url"
                      value={linkPlatform}
                      onChange={(e) => setLinkPlatform(e.target.value)}
                      className="block w-full px-2.5 py-1.5 border border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-darkBg text-[11px]"
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[10px]">YouTube Tutorial</label>
                    <input
                      type="url"
                      value={linkYoutube}
                      onChange={(e) => setLinkYoutube(e.target.value)}
                      className="block w-full px-2.5 py-1.5 border border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-darkBg text-[11px]"
                      placeholder="https://youtube.com/..."
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[10px]">Documentation Link</label>
                    <input
                      type="url"
                      value={linkDoc}
                      onChange={(e) => setLinkDoc(e.target.value)}
                      className="block w-full px-2.5 py-1.5 border border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-darkBg text-[11px]"
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[10px]">PDF Link</label>
                    <input
                      type="url"
                      value={linkPdf}
                      onChange={(e) => setLinkPdf(e.target.value)}
                      className="block w-full px-2.5 py-1.5 border border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-darkBg text-[11px]"
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[10px]">Google Form Link</label>
                    <input
                      type="url"
                      value={linkGoogleForm}
                      onChange={(e) => setLinkGoogleForm(e.target.value)}
                      className="block w-full px-2.5 py-1.5 border border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-darkBg text-[11px]"
                      placeholder="https://forms.gle/..."
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submittingTask}
                className="w-full flex justify-center items-center py-2.5 rounded-xl text-xs font-bold text-white bg-brandBlue hover:bg-brandBlue/90 disabled:opacity-50 transition-all shadow mt-2 cursor-pointer"
              >
                {submittingTask ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : editingTask ? 'Update Task' : 'Create & Assign Task'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RESET PASSWORD */}
      {showPassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-darkCard border border-gray-200 dark:border-darkBorder w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden p-6 space-y-4">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Forced Reset User Password</h3>
            
            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Set New Password (min 6 chars)</label>
                <input
                  type="password"
                  required
                  value={resetPassVal}
                  onChange={(e) => setResetPassVal(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs text-gray-900 dark:text-white focus:outline-none"
                  placeholder="NewSecretPassword123"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowPassModal(null)}
                  className="flex-1 py-2 border border-gray-200 dark:border-gray-800 rounded-xl text-xs font-bold text-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPass}
                  className="flex-1 py-2 rounded-xl text-xs font-bold text-white bg-brandBlue hover:bg-brandBlue/90"
                >
                  {submittingPass ? 'Updating...' : 'Save Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REVIEW SUBMISSION */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-darkCard border border-gray-200 dark:border-darkBorder w-full max-w-md rounded-3xl shadow-2xl overflow-hidden p-6 space-y-4">
            <div>
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Review User Submission</h3>
              <p className="text-[10px] text-gray-400 mt-0.5">Task: {showReviewModal.taskTitle} (by {showReviewModal.userName})</p>
            </div>

            {/* Proof view */}
            <div className="p-3.5 bg-gray-50 dark:bg-darkBg/50 border border-gray-100 dark:border-darkBorder rounded-xl space-y-2 text-xs font-semibold text-gray-500">
              {showReviewModal.proofLink && (
                <div>
                  <span className="block text-[10px] text-gray-400">Proof URL:</span>
                  <a href={showReviewModal.proofLink} target="_blank" rel="noreferrer" className="text-brandBlue hover:underline flex items-center gap-1 font-bold break-all">
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" /> {showReviewModal.proofLink}
                  </a>
                </div>
              )}
              {showReviewModal.proofFile && (
                <div>
                  <span className="block text-[10px] text-gray-400">Proof File Attachment:</span>
                  <a href={showReviewModal.proofFile} target="_blank" rel="noreferrer" className="text-brandBlue hover:underline flex items-center gap-1 font-bold">
                    <FileText className="w-3.5 h-3.5 shrink-0" /> View / Download Proof File
                  </a>
                </div>
              )}
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs font-semibold text-gray-700 dark:text-gray-300">
              
              {/* Approval/Rejection status */}
              <div>
                <label className="block mb-1.5">Review Decision</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setReviewStatus('approved')}
                    className={`py-2 px-4 rounded-xl border font-bold flex items-center justify-center gap-1 ${
                      reviewStatus === 'approved' 
                        ? 'border-brandGreen bg-brandGreen/10 text-brandGreen shadow-sm' 
                        : 'border-gray-200 dark:border-gray-800 text-gray-400'
                    }`}
                  >
                    <Check className="w-4 h-4" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewStatus('rejected')}
                    className={`py-2 px-4 rounded-xl border font-bold flex items-center justify-center gap-1 ${
                      reviewStatus === 'rejected' 
                        ? 'border-brandRed bg-brandRed/10 text-brandRed shadow-sm' 
                        : 'border-gray-200 dark:border-gray-800 text-gray-400'
                    }`}
                  >
                    <X className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>

              {/* Feedback Comment */}
              <div>
                <label className="block mb-1">Feedback Comments / Remarks {reviewStatus === 'rejected' && '*'}</label>
                <textarea
                  required={reviewStatus === 'rejected'}
                  value={reviewFeedback}
                  onChange={(e) => setReviewFeedback(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs text-gray-900 dark:text-white focus:outline-none h-20 resize-none"
                  placeholder={reviewStatus === 'approved' ? 'Good job! Points awarded.' : 'Explain why this was rejected and what to fix...'}
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(null)}
                  className="flex-1 py-2 border border-gray-200 dark:border-gray-800 rounded-xl text-xs font-bold text-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="flex-1 py-2 rounded-xl text-xs font-bold text-white bg-brandBlue hover:bg-brandBlue/90"
                >
                  {submittingReview ? 'Submitting...' : 'Save Decision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default AdminDashboard;
