
import React, { useState, useRef, useEffect } from 'react';
import { Plus, Clock, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, CheckSquare, Square, X, Calendar, User, Briefcase, RefreshCcw, ArrowUpDown, Paperclip, File, Trash2, Image as ImageIcon, Download, MapPin } from 'lucide-react';
import { Task, Attachment, Zone } from '../types';

const departmentWorkflows: Record<string, string[]> = {
  'Production': ['Received', 'In Progress', 'Quality Check', 'Shipped'],
  'Sales': ['Order Received', 'Processing', 'Dispatched', 'Delivered'],
  'HR': ['Open', 'Screening', 'Interviewing', 'Offer Sent', 'Hired'],
  'Accounts': ['Pending', 'Reviewing', 'Approved', 'Paid'],
  'General': ['Pending', 'In Progress', 'Completed']
};

const mockTasks: Task[] = [
  { 
    id: '1', 
    title: 'Approve Festive Season Production Plan', 
    department: 'Production', 
    priority: 'High', 
    status: 'Quality Check', 
    assignee: 'Ramesh K.', 
    dueDate: 'Today',
    branch: 'Factory Unit (Perundurai)',
    subtasks: [
      { id: 's1', title: 'Review raw material inventory', completed: true },
      { id: 's2', title: 'Approve overtime budget', completed: false },
      { id: 's3', title: 'Sign off on final production schedule', completed: false },
    ],
    attachments: [
        { id: 'a1', name: 'production_draft_v2.pdf', type: 'document', url: '#', size: '2.4 MB' }
    ]
  },
  { 
    id: '2', 
    title: 'Verify Monthly GST Returns', 
    department: 'Accounts', 
    priority: 'High', 
    status: 'Reviewing', 
    assignee: 'Suresh M.', 
    dueDate: 'Tomorrow',
    branch: 'Main Branch (Brough Rd)',
    subtasks: []
  },
  { 
    id: '3', 
    title: 'Interview Store Manager Candidates', 
    department: 'HR', 
    priority: 'Medium', 
    status: 'Screening', 
    assignee: 'Anita S.', 
    dueDate: 'Oct 24',
    branch: 'Gobi Branch',
    subtasks: [
      { id: 's4', title: 'Shortlist resumes', completed: true },
    ] 
  },
  { 
    id: '4', 
    title: 'Dispatch Corporate Gift Orders', 
    department: 'Sales', 
    priority: 'Medium', 
    status: 'Dispatched', 
    assignee: 'Team A', 
    dueDate: 'Oct 22',
    branch: 'Main Branch (Brough Rd)',
    subtasks: [
      { id: 's5', title: 'Pack 500 gift boxes', completed: true },
      { id: 's6', title: 'Print shipping labels', completed: true },
    ],
    attachments: [
        { id: 'a2', name: 'label_sample.jpg', type: 'image', url: 'https://placehold.co/100x100', size: '450 KB' }
    ]
  },
];

interface TaskBoardProps {
    availableBranches?: Zone[];
}

const TaskBoard: React.FC<TaskBoardProps> = ({ availableBranches = [] }) => {
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [activeTab, setActiveTab] = useState('All');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [newSubtaskInput, setNewSubtaskInput] = useState<{ [key: string]: string }>({});
  const [toast, setToast] = useState<{ message: string; visible: boolean } | null>(null);
  const [sortBy, setSortBy] = useState<string>('Default');
  
  // New Task Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTaskData, setNewTaskData] = useState<Partial<Task>>({
      title: '',
      department: 'Production',
      priority: 'Medium',
      assignee: '',
      dueDate: '',
      branch: '',
      attachments: []
  });
  
  // Hidden input refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalFileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast(null), 3000);
  };

  const toggleExpand = (id: string) => {
    setExpandedTaskId(expandedTaskId === id ? null : id);
  };

  const handleSubtaskToggle = (taskId: string, subtaskId: string) => {
    let isCompleting = false;
    setTasks(tasks.map(task => {
      if (task.id === taskId && task.subtasks) {
        return {
          ...task,
          subtasks: task.subtasks.map(st => {
            if (st.id === subtaskId) {
                isCompleting = !st.completed;
                return { ...st, completed: !st.completed };
            }
            return st;
          })
        };
      }
      return task;
    }));

    if (isCompleting) {
        showToast("Subtask completed");
    }
  };

  const handleAddSubtask = (taskId: string) => {
    const title = newSubtaskInput[taskId]?.trim();
    if (!title) return;

    setTasks(tasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          subtasks: [
            ...(task.subtasks || []),
            { id: Date.now().toString(), title, completed: false }
          ]
        };
      }
      return task;
    }));

    setNewSubtaskInput({ ...newSubtaskInput, [taskId]: '' });
  };

  // --- Attachment Logic ---

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, taskId: string | 'NEW_MODAL') => {
      const file = e.target.files?.[0];
      if (!file) return;

      const newAttachment: Attachment = {
          id: Date.now().toString(),
          name: file.name,
          type: file.type.startsWith('image') ? 'image' : 'document',
          url: URL.createObjectURL(file), // Create a blob URL for preview
          size: (file.size / 1024).toFixed(0) + ' KB'
      };

      if (taskId === 'NEW_MODAL') {
          setNewTaskData(prev => ({
              ...prev,
              attachments: [...(prev.attachments || []), newAttachment]
          }));
      } else {
          setTasks(prev => prev.map(t => {
              if (t.id === taskId) {
                  return {
                      ...t,
                      attachments: [...(t.attachments || []), newAttachment]
                  };
              }
              return t;
          }));
          showToast("File attached successfully");
      }
      
      // Reset input
      e.target.value = '';
  };

  const handleDeleteAttachment = (taskId: string | 'NEW_MODAL', attachmentId: string) => {
      if (taskId === 'NEW_MODAL') {
          setNewTaskData(prev => ({
              ...prev,
              attachments: prev.attachments?.filter(a => a.id !== attachmentId)
          }));
      } else {
          setTasks(prev => prev.map(t => {
              if (t.id === taskId) {
                  return {
                      ...t,
                      attachments: t.attachments?.filter(a => a.id !== attachmentId)
                  };
              }
              return t;
          }));
      }
  };

  const handleCreateTask = () => {
    if (!newTaskData.title || !newTaskData.assignee) {
        showToast("Please fill in required fields");
        return;
    }

    const dept = (newTaskData.department as string) || 'Production';
    // Set initial status based on workflow
    const initialStatus = departmentWorkflows[dept]?.[0] || 'Pending';
    
    const branchName = newTaskData.branch || (availableBranches.length > 0 ? availableBranches[0].name : 'Main Branch');

    const newTask: Task = {
        id: Date.now().toString(),
        title: newTaskData.title || 'Untitled',
        department: dept as any,
        priority: (newTaskData.priority as any) || 'Medium',
        status: initialStatus,
        assignee: newTaskData.assignee || 'Unassigned',
        dueDate: newTaskData.dueDate || 'No Date',
        branch: branchName,
        subtasks: [],
        attachments: newTaskData.attachments || []
    };

    setTasks([newTask, ...tasks]);
    setIsModalOpen(false);
    setNewTaskData({ title: '', department: 'Production', priority: 'Medium', assignee: '', dueDate: '', branch: '', attachments: [] });
    showToast("New task created successfully");
  };

  const handleStatusChange = (taskId: string, newStatus: string) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    showToast(`Status updated to ${newStatus}`);
  };

  const getDepartmentBadgeColor = (dept: string) => {
    switch (dept) {
      case 'Production': return 'bg-orange-100 text-orange-700 border border-orange-200';
      case 'Sales': return 'bg-blue-100 text-blue-700 border border-blue-200';
      case 'HR': return 'bg-purple-100 text-purple-700 border border-purple-200';
      case 'Accounts': return 'bg-green-100 text-green-700 border border-green-200';
      default: return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
      // Common status color mapping
      if (['Completed', 'Shipped', 'Delivered', 'Hired', 'Paid'].includes(status)) return 'bg-green-100 text-green-700 border-green-200';
      if (['In Progress', 'Processing', 'Quality Check', 'Reviewing', 'Interviewing'].includes(status)) return 'bg-blue-50 text-blue-700 border-blue-200';
      if (['Dispatched', 'Offer Sent'].includes(status)) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      return 'bg-gray-100 text-gray-600 border-gray-200';
  };

  const filteredTasks = activeTab === 'All' 
    ? tasks 
    : tasks.filter(t => t.department === activeTab);

  const sortedTasks = [...filteredTasks].sort((a, b) => {
      if (sortBy === 'Priority') {
          const priorities = { 'High': 3, 'Medium': 2, 'Low': 1 };
          return priorities[b.priority] - priorities[a.priority];
      }
      if (sortBy === 'Department') {
          return a.department.localeCompare(b.department);
      }
      if (sortBy === 'Due Date') {
          return a.dueDate.localeCompare(b.dueDate);
      }
      return 0;
  });

  return (
    <div className="space-y-6 h-full flex flex-col animate-in fade-in relative">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Task Management</h2>
          <p className="text-gray-500 text-sm">Assign, track, and complete departmental tasks</p>
        </div>
        <div className="flex items-center gap-3">
             {/* Sort Dropdown */}
             <div className="relative">
                <ArrowUpDown size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select 
                    className="pl-9 pr-8 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-srm-red/20 bg-white cursor-pointer appearance-none"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                >
                    <option value="Default">Sort by...</option>
                    <option value="Priority">Priority</option>
                    <option value="Department">Department</option>
                    <option value="Due Date">Due Date</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                    <ChevronDown size={14} className="text-gray-400" />
                </div>
            </div>

            <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-srm-red text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 flex items-center gap-2 shadow-sm transition-colors"
            >
            <Plus size={18} /> <span className="hidden sm:inline">New Task</span>
            </button>
        </div>
      </div>

      <div className="flex gap-4 border-b border-gray-200 pb-1 overflow-x-auto">
         {['All', 'Production', 'Sales', 'Accounts', 'HR'].map(tab => (
             <button 
                key={tab} 
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap ${
                    activeTab === tab 
                    ? 'text-srm-red border-b-2 border-srm-red bg-red-50' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
            >
                {tab}
            </button>
         ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pb-20">
        {sortedTasks.map(task => (
          <div key={task.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow group">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getDepartmentBadgeColor(task.department)}`}>
                        {task.department}
                    </span>
                    <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded ${
                        task.priority === 'High' ? 'bg-red-50 text-red-600' : 
                        task.priority === 'Medium' ? 'bg-yellow-50 text-yellow-600' : 'bg-green-50 text-green-600'
                    }`}>
                        <AlertCircle size={10} /> {task.priority}
                    </span>
                    {task.branch && (
                         <span className="flex items-center gap-1 text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded">
                            <MapPin size={10} /> {task.branch}
                         </span>
                    )}
                </div>
                <h3 className="font-semibold text-gray-800 text-lg">{task.title}</h3>
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                        <User size={14} />
                        {task.assignee}
                    </div>
                    <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        {task.dueDate}
                    </div>
                     {task.attachments && task.attachments.length > 0 && (
                        <div className="flex items-center gap-1 text-blue-600">
                            <Paperclip size={14} />
                            {task.attachments.length}
                        </div>
                    )}
                </div>
              </div>

              <div className="flex items-center gap-4 self-start md:self-center">
                 {/* Status Selector */}
                 <div className="relative">
                    <select 
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className={`appearance-none cursor-pointer pl-3 pr-8 py-1.5 rounded-lg text-xs font-bold border outline-none focus:ring-2 focus:ring-offset-1 focus:ring-srm-red/20 transition-all ${getStatusColor(task.status)}`}
                    >
                        {(departmentWorkflows[task.department] || departmentWorkflows['General']).map((statusOption) => (
                            <option key={statusOption} value={statusOption} className="bg-white text-gray-800">
                                {statusOption}
                            </option>
                        ))}
                    </select>
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                        <ChevronDown size={12} />
                    </div>
                 </div>

                 <button 
                    onClick={() => toggleExpand(task.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors"
                >
                    {expandedTaskId === task.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
              </div>
            </div>

            {/* Subtasks & Attachments Section */}
            {expandedTaskId === task.id && (
                <div className="mt-4 pt-4 border-t border-gray-100 animate-in slide-in-from-top-2 flex flex-col md:flex-row gap-6">
                    {/* Left: Subtasks */}
                    <div className="flex-1">
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <CheckSquare size={14} /> Subtasks
                        </h4>
                        <div className="space-y-2 mb-3">
                            {task.subtasks && task.subtasks.length > 0 ? (
                                task.subtasks.map(subtask => (
                                    <div 
                                        key={subtask.id} 
                                        className="flex items-center gap-3 group/sub cursor-pointer hover:bg-gray-50 p-2 rounded-lg -mx-2 transition-colors duration-200"
                                        onClick={() => handleSubtaskToggle(task.id, subtask.id)}
                                    >
                                        <div className={`transition-transform duration-200 ${subtask.completed ? 'scale-110' : 'scale-100'}`}>
                                            {subtask.completed ? (
                                                <CheckSquare size={18} className="text-green-500 bg-white" />
                                            ) : (
                                                <Square size={18} className="text-gray-300 group-hover/sub:text-gray-400" />
                                            )}
                                        </div>
                                        <span className={`text-sm transition-all duration-300 ${subtask.completed ? 'text-gray-400 line-through decoration-gray-300' : 'text-gray-700'}`}>
                                            {subtask.title}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-400 italic">No subtasks yet.</p>
                            )}
                        </div>
                        
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                placeholder="Add a subtask..." 
                                className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-srm-red focus:ring-1 focus:ring-srm-red"
                                value={newSubtaskInput[task.id] || ''}
                                onChange={(e) => setNewSubtaskInput({...newSubtaskInput, [task.id]: e.target.value})}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask(task.id)}
                            />
                            <button 
                                onClick={() => handleAddSubtask(task.id)}
                                className="bg-gray-100 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                                <Plus size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Right: Attachments */}
                    <div className="flex-1 border-l border-gray-100 pl-6 md:border-l-0 md:pl-0 md:border-l border-gray-100">
                        <div className="flex justify-between items-center mb-3">
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                <Paperclip size={14} /> Attachments
                            </h4>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                onChange={(e) => handleFileUpload(e, task.id)} 
                            />
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="text-xs text-srm-red font-medium hover:underline flex items-center gap-1"
                            >
                                <Plus size={12} /> Add File
                            </button>
                        </div>

                        <div className="space-y-2">
                            {task.attachments && task.attachments.length > 0 ? (
                                task.attachments.map(file => (
                                    <div key={file.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg border border-gray-100 group">
                                        <div className={`w-8 h-8 rounded flex items-center justify-center shrink-0 ${file.type === 'image' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                                            {file.type === 'image' ? <ImageIcon size={16} /> : <File size={16} />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-700 truncate">{file.name}</p>
                                            <p className="text-[10px] text-gray-500">{file.size || 'Unknown size'}</p>
                                        </div>
                                        <button className="text-gray-400 hover:text-gray-600">
                                            <Download size={14} />
                                        </button>
                                        <button 
                                            onClick={() => handleDeleteAttachment(task.id, file.id)}
                                            className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-400 italic">No files attached.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
          </div>
        ))}
        {sortedTasks.length === 0 && (
            <div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-dashed border-gray-200">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Briefcase size={32} className="text-gray-300" />
                </div>
                <p>No tasks found for {activeTab}</p>
            </div>
        )}
      </div>

       {/* New Task Modal */}
       {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 m-4 animate-in zoom-in-95">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-800">Create New Task</h3>
                    <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
                        <div className="relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><Briefcase size={16} /></div>
                            <input 
                                type="text" 
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none"
                                placeholder="e.g. Audit Branch Inventory"
                                value={newTaskData.title}
                                onChange={e => setNewTaskData({...newTaskData, title: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                            <select 
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none bg-white"
                                value={newTaskData.department}
                                onChange={e => setNewTaskData({...newTaskData, department: e.target.value as any})}
                            >
                                <option value="Production">Production</option>
                                <option value="Sales">Sales</option>
                                <option value="HR">HR</option>
                                <option value="Accounts">Accounts</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                             <div className="relative">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><AlertCircle size={16} /></div>
                                <select 
                                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none bg-white"
                                    value={newTaskData.priority}
                                    onChange={e => setNewTaskData({...newTaskData, priority: e.target.value as any})}
                                >
                                    <option value="High">High</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Low">Low</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
                            <div className="relative">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><User size={16} /></div>
                                <input 
                                    type="text" 
                                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none"
                                    placeholder="e.g. John Doe"
                                    value={newTaskData.assignee}
                                    onChange={e => setNewTaskData({...newTaskData, assignee: e.target.value})}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                            <div className="relative">
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><Calendar size={16} /></div>
                                <input 
                                    type="text" 
                                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none"
                                    placeholder="e.g. Tomorrow"
                                    value={newTaskData.dueDate}
                                    onChange={e => setNewTaskData({...newTaskData, dueDate: e.target.value})}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Branch Selection for New Task */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Branch / Location</label>
                        <div className="relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><MapPin size={16} /></div>
                            <select 
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none bg-white"
                                value={newTaskData.branch}
                                onChange={e => setNewTaskData({...newTaskData, branch: e.target.value})}
                            >
                                <option value="">Select Branch</option>
                                {availableBranches.length > 0 ? (
                                    availableBranches.map(zone => (
                                        <option key={zone.id} value={zone.name}>{zone.name}</option>
                                    ))
                                ) : (
                                    <>
                                        <option value="Main Branch (Brough Rd)">Main Branch (Brough Rd)</option>
                                        <option value="Factory Unit (Perundurai)">Factory Unit (Perundurai)</option>
                                    </>
                                )}
                            </select>
                        </div>
                    </div>

                    {/* Attachments for New Task */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-medium text-gray-700">Attachments</label>
                            <button 
                                onClick={() => modalFileInputRef.current?.click()}
                                className="text-xs text-srm-red font-bold hover:underline"
                            >
                                + Upload File
                            </button>
                            <input 
                                type="file" 
                                ref={modalFileInputRef} 
                                className="hidden" 
                                onChange={(e) => handleFileUpload(e, 'NEW_MODAL')} 
                            />
                        </div>
                        <div className="bg-gray-50 rounded-lg border border-gray-200 p-2 space-y-2 min-h-[60px]">
                             {newTaskData.attachments && newTaskData.attachments.length > 0 ? (
                                newTaskData.attachments.map(file => (
                                    <div key={file.id} className="flex items-center gap-2 p-1.5 bg-white rounded border border-gray-100 shadow-sm">
                                        <div className={`w-6 h-6 rounded flex items-center justify-center text-xs ${file.type === 'image' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                                            {file.type === 'image' ? <ImageIcon size={12} /> : <File size={12} />}
                                        </div>
                                        <span className="text-xs text-gray-700 flex-1 truncate">{file.name}</span>
                                        <button onClick={() => handleDeleteAttachment('NEW_MODAL', file.id)} className="text-gray-400 hover:text-red-500">
                                            <X size={12} />
                                        </button>
                                    </div>
                                ))
                             ) : (
                                <p className="text-xs text-gray-400 text-center py-2">No files selected</p>
                             )}
                        </div>
                    </div>
                </div>

                <div className="flex gap-3 mt-8">
                    <button onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                    <button onClick={handleCreateTask} className="flex-1 px-4 py-2 bg-srm-red text-white rounded-lg hover:bg-red-700 transition-colors shadow-lg shadow-red-200">Create Task</button>
                </div>
            </div>
        </div>
       )}

       {/* Toast Notification */}
       {toast && toast.visible && (
        <div className="fixed bottom-6 right-6 z-[100] bg-gray-900 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 transition-all duration-300 transform translate-y-0 opacity-100">
            <CheckCircle2 size={20} className="text-green-400" />
            <span className="text-sm font-medium">{toast.message}</span>
        </div>
       )}
    </div>
  );
};

export default TaskBoard;
