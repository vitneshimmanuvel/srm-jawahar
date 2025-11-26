
import React, { useState, useEffect, useMemo } from 'react';
import { Search, Send, Plus, Users, MoreVertical, Phone, Video, Image, Paperclip, X, Check } from 'lucide-react';

interface ChatUser {
  id: string;
  name: string;
  branch: string;
  role: string;
  online: boolean;
  avatarColor: string;
}

interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
}

interface Thread {
  id: string;
  type: 'direct' | 'group';
  name: string;
  participants: string[]; // IDs
  messages: Message[];
  unreadCount: number;
}

// Generate ~300 dummy users
const BRANCHES = ['Main Branch', 'Factory', 'West Outlet', 'North Franchise', 'South Hub', 'East Corner', 'Airport Kiosk', 'Mall Outlet 1'];
const ROLES = ['Sales Exec', 'Manager', 'Production', 'Driver', 'Accountant'];
const COLORS = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-orange-500'];

const generateUsers = (): ChatUser[] => {
  const users: ChatUser[] = [];
  users.push({ id: 'me', name: 'You (Super Admin)', branch: 'HQ', role: 'Admin', online: true, avatarColor: 'bg-srm-red' });
  
  for (let i = 1; i <= 300; i++) {
    users.push({
      id: `u${i}`,
      name: `Employee ${i}`,
      branch: BRANCHES[Math.floor(Math.random() * BRANCHES.length)],
      role: ROLES[Math.floor(Math.random() * ROLES.length)],
      online: Math.random() > 0.7,
      avatarColor: COLORS[Math.floor(Math.random() * COLORS.length)],
    });
  }
  return users;
};

const ChatSystem: React.FC = () => {
  const allUsers = useMemo(() => generateUsers(), []);
  const [activeThreadId, setActiveThreadId] = useState<string | null>('t1');
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  
  // Group creation state
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [groupSearchQuery, setGroupSearchQuery] = useState('');
  const [selectedUsersForGroup, setSelectedUsersForGroup] = useState<string[]>([]);

  // Mock Threads
  const [threads, setThreads] = useState<Thread[]>([
    {
      id: 't1',
      type: 'group',
      name: 'Managers - All Branches',
      participants: ['u1', 'u2', 'u3', 'u4', 'u5'],
      unreadCount: 2,
      messages: [
        { id: 'm1', senderId: 'u2', text: 'Has everyone submitted the EOD report?', timestamp: '09:30 AM' },
        { id: 'm2', senderId: 'me', text: 'Still waiting on North Franchise.', timestamp: '09:32 AM' },
        { id: 'm3', senderId: 'u5', text: 'Submitting now, sorry for delay!', timestamp: '09:35 AM' },
      ]
    },
    {
        id: 't2',
        type: 'direct',
        name: 'Employee 4',
        participants: ['u4'],
        unreadCount: 0,
        messages: [
            { id: 'm4', senderId: 'u4', text: 'Sir, regarding my leave application...', timestamp: 'Yesterday' }
        ]
    }
  ]);

  const activeThread = threads.find(t => t.id === activeThreadId);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !activeThreadId) return;

    const newMessage: Message = {
        id: Date.now().toString(),
        senderId: 'me',
        text: messageInput,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setThreads(prev => prev.map(t => {
        if (t.id === activeThreadId) {
            return { ...t, messages: [...t.messages, newMessage] };
        }
        return t;
    }));
    setMessageInput('');
  };

  const handleCreateGroup = () => {
    if (!newGroupName || selectedUsersForGroup.length === 0) return;

    const newThread: Thread = {
        id: `g${Date.now()}`,
        type: 'group',
        name: newGroupName,
        participants: selectedUsersForGroup,
        messages: [],
        unreadCount: 0
    };

    setThreads([newThread, ...threads]);
    setActiveThreadId(newThread.id);
    setIsGroupModalOpen(false);
    setNewGroupName('');
    setGroupSearchQuery('');
    setSelectedUsersForGroup([]);
  };

  const toggleUserSelection = (userId: string) => {
      if (selectedUsersForGroup.includes(userId)) {
          setSelectedUsersForGroup(prev => prev.filter(id => id !== userId));
      } else {
          setSelectedUsersForGroup(prev => [...prev, userId]);
      }
  };

  const startDirectChat = (user: ChatUser) => {
      // Check if thread exists
      const existing = threads.find(t => t.type === 'direct' && t.participants.includes(user.id));
      if (existing) {
          setActiveThreadId(existing.id);
      } else {
          const newThread: Thread = {
              id: `d${user.id}`,
              type: 'direct',
              name: user.name,
              participants: [user.id],
              messages: [],
              unreadCount: 0
          };
          setThreads([newThread, ...threads]);
          setActiveThreadId(newThread.id);
      }
      setSearchQuery(''); // clear search to show threads
  };

  // --- Filtering Logic ---

  // 1. Filter Threads (Conversations)
  const filteredThreads = useMemo(() => {
    if (!searchQuery) return threads;
    return threads.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [threads, searchQuery]);

  // 2. Filter Directory (Global Users) for Main Sidebar
  const filteredDirectoryUsers = useMemo(() => {
    if (!searchQuery) return [];
    return allUsers.filter(u => 
        u.id !== 'me' && 
        (u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        u.branch.toLowerCase().includes(searchQuery.toLowerCase()))
    ).slice(0, 20);
  }, [allUsers, searchQuery]);

  // 3. Filter Directory for Group Modal
  const groupModalUsers = useMemo(() => {
    return allUsers.filter(u => 
        u.id !== 'me' && 
        (u.name.toLowerCase().includes(groupSearchQuery.toLowerCase()) || 
        u.branch.toLowerCase().includes(groupSearchQuery.toLowerCase()))
    ).slice(0, 50);
  }, [allUsers, groupSearchQuery]);


  // Helper to render a thread item
  const renderThreadItem = (thread: Thread) => (
    <div 
        key={thread.id}
        onClick={() => setActiveThreadId(thread.id)}
        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${activeThreadId === thread.id ? 'bg-white shadow-sm border border-gray-100' : 'hover:bg-gray-200/50'}`}
    >
        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${thread.type === 'group' ? 'bg-gray-800' : 'bg-srm-orange'}`}>
            {thread.type === 'group' ? <Users size={20} /> : thread.name[0]}
        </div>
        <div className="flex-1 min-w-0">
            <div className="flex justify-between items-baseline mb-1">
                <h4 className="font-semibold text-gray-800 text-sm truncate">{thread.name}</h4>
                {thread.messages.length > 0 && <span className="text-xs text-gray-400">{thread.messages[thread.messages.length-1].timestamp}</span>}
            </div>
            <p className="text-xs text-gray-500 truncate">
                {thread.messages.length > 0 ? thread.messages[thread.messages.length-1].text : 'No messages yet'}
            </p>
        </div>
        {thread.unreadCount > 0 && (
            <span className="w-5 h-5 bg-srm-red text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                {thread.unreadCount}
            </span>
        )}
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden animate-in fade-in">
      
      {/* LEFT SIDEBAR: Threads & Search */}
      <div className="w-80 border-r border-gray-100 flex flex-col bg-gray-50">
        <div className="p-4 bg-white border-b border-gray-100">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg text-gray-800">Chats</h3>
                <button 
                    onClick={() => setIsGroupModalOpen(true)}
                    className="p-2 hover:bg-gray-100 rounded-full text-gray-600" title="New Group"
                >
                    <Plus size={20} />
                </button>
            </div>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input 
                    type="text" 
                    placeholder="Search chats or employees..." 
                    className="w-full pl-9 pr-4 py-2 bg-gray-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-srm-red/20 outline-none"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
        </div>

        <div className="flex-1 overflow-y-auto">
            {searchQuery ? (
                // SEARCH RESULTS (Mixed Threads + Directory)
                <div className="p-2 space-y-4">
                    {/* 1. Matched Threads */}
                    {filteredThreads.length > 0 && (
                        <div>
                             <p className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Conversations</p>
                             <div className="space-y-1">
                                {filteredThreads.map(renderThreadItem)}
                             </div>
                        </div>
                    )}

                    {/* 2. Matched Users (to start new chat) */}
                    {filteredDirectoryUsers.length > 0 && (
                         <div>
                            <p className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Directory Results</p>
                            <div className="space-y-1">
                                {filteredDirectoryUsers.map(user => (
                                    <div 
                                        key={user.id} 
                                        onClick={() => startDirectChat(user)}
                                        className="flex items-center gap-3 p-3 hover:bg-white rounded-lg cursor-pointer transition-colors"
                                    >
                                        <div className={`w-10 h-10 rounded-full ${user.avatarColor} flex items-center justify-center text-white font-bold text-xs relative`}>
                                            {user.name.split(' ').map(n=>n[0]).join('')}
                                            {user.online && <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                                            <p className="text-xs text-gray-500">{user.role} • {user.branch}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {filteredThreads.length === 0 && filteredDirectoryUsers.length === 0 && (
                        <div className="text-center py-8 text-gray-400 text-sm">
                            No results found for "{searchQuery}"
                        </div>
                    )}
                </div>
            ) : (
                // DEFAULT THREAD LIST
                <div className="p-2 space-y-1">
                    {threads.map(renderThreadItem)}
                </div>
            )}
        </div>
      </div>

      {/* RIGHT CHAT AREA */}
      <div className="flex-1 flex flex-col bg-[#e5ddd5]/30"> {/* WhatsApp-ish background tint */}
        {activeThread ? (
            <>
                {/* Header */}
                <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${activeThread.type === 'group' ? 'bg-gray-800' : 'bg-srm-orange'}`}>
                            {activeThread.type === 'group' ? <Users size={20} /> : activeThread.name[0]}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800">{activeThread.name}</h3>
                            <p className="text-xs text-gray-500">
                                {activeThread.type === 'group' 
                                    ? `${activeThread.participants.length + 1} participants` 
                                    : 'Online'
                                }
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-gray-600">
                        <Phone size={20} className="cursor-pointer hover:text-srm-red" />
                        <Video size={20} className="cursor-pointer hover:text-srm-red" />
                        <div className="w-px h-6 bg-gray-200"></div>
                        <MoreVertical size={20} className="cursor-pointer hover:text-gray-900" />
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {activeThread.messages.map(msg => {
                        const isMe = msg.senderId === 'me';
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[70%] rounded-lg px-4 py-2 shadow-sm ${
                                    isMe ? 'bg-[#dcf8c6] text-gray-800 rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none'
                                }`}>
                                    {!isMe && activeThread.type === 'group' && (
                                        <p className="text-xs font-bold text-orange-600 mb-1">
                                            {allUsers.find(u => u.id === msg.senderId)?.name || 'Unknown'}
                                        </p>
                                    )}
                                    <p className="text-sm leading-relaxed">{msg.text}</p>
                                    <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-green-800/60' : 'text-gray-400'}`}>
                                        {msg.timestamp}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white shrink-0 flex items-center gap-3">
                    <button className="text-gray-500 hover:text-gray-700"><Plus size={24} /></button>
                    <div className="flex-1 bg-gray-100 rounded-full px-4 py-2 flex items-center gap-2 focus-within:ring-1 focus-within:ring-srm-red/50">
                        <input 
                            type="text" 
                            className="bg-transparent border-none outline-none flex-1 text-sm text-gray-800 placeholder-gray-500"
                            placeholder="Type a message..."
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        />
                        <Paperclip size={18} className="text-gray-400 cursor-pointer hover:text-gray-600" />
                        <Image size={18} className="text-gray-400 cursor-pointer hover:text-gray-600" />
                    </div>
                    <button 
                        onClick={handleSendMessage}
                        className={`p-3 rounded-full text-white shadow-sm transition-transform ${messageInput.trim() ? 'bg-srm-red hover:scale-110' : 'bg-gray-300'}`}
                    >
                        <Send size={20} />
                    </button>
                </div>
            </>
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Users size={40} />
                </div>
                <p>Select a chat or start a new conversation</p>
            </div>
        )}
      </div>

        {/* CREATE GROUP MODAL */}
        {isGroupModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 m-4 flex flex-col max-h-[80vh]">
                    <div className="flex justify-between items-center mb-4 shrink-0">
                        <h3 className="text-xl font-bold text-gray-800">Create New Group</h3>
                        <button onClick={() => setIsGroupModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="mb-4 shrink-0">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none"
                            placeholder="e.g. Sales Team - North"
                            value={newGroupName}
                            onChange={e => setNewGroupName(e.target.value)}
                        />
                    </div>

                    <div className="mb-2 shrink-0">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Add Participants ({selectedUsersForGroup.length})
                        </label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                            <input 
                                type="text" 
                                className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-srm-red/20 outline-none"
                                placeholder="Search employees..."
                                value={groupSearchQuery}
                                onChange={e => setGroupSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto border border-gray-100 rounded-lg p-2 space-y-1 min-h-0">
                        {groupModalUsers.map(user => (
                            <div 
                                key={user.id} 
                                onClick={() => toggleUserSelection(user.id)}
                                className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer ${selectedUsersForGroup.includes(user.id) ? 'bg-red-50' : 'hover:bg-gray-50'}`}
                            >
                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedUsersForGroup.includes(user.id) ? 'bg-srm-red border-srm-red text-white' : 'border-gray-300'}`}>
                                    {selectedUsersForGroup.includes(user.id) && <Check size={12} />}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{user.name}</p>
                                    <p className="text-xs text-gray-500">{user.role} • {user.branch}</p>
                                </div>
                            </div>
                        ))}
                        {groupModalUsers.length === 0 && (
                            <div className="text-center py-4 text-gray-400 text-xs">No users found</div>
                        )}
                    </div>

                    <div className="flex gap-3 mt-4 shrink-0">
                         <button onClick={() => setIsGroupModalOpen(false)} className="flex-1 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                         <button 
                            onClick={handleCreateGroup}
                            disabled={!newGroupName || selectedUsersForGroup.length === 0}
                            className="flex-1 px-4 py-2 bg-srm-red text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                        >
                            Create Group
                         </button>
                    </div>
                </div>
            </div>
        )}

    </div>
  );
};

export default ChatSystem;
