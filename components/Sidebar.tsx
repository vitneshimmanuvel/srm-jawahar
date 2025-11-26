
import React from 'react';
import { LayoutDashboard, Map, ClipboardList, Users, MessageSquareMore, LogOut, Settings, MessageSquareText, Briefcase, UserCircle } from 'lucide-react';
import { ViewState, UserRole } from '../types';
import { Logo } from './Logo';

interface SidebarProps {
  activeView: ViewState;
  onChangeView: (view: ViewState) => void;
  userRole: UserRole;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, onChangeView, userRole }) => {
  
  const getMenuItems = () => {
      switch(userRole) {
          case UserRole.SUPERADMIN:
              return [
                { id: 'DASHBOARD' as ViewState, label: 'Admin Dashboard', icon: LayoutDashboard },
                { id: 'MAP' as ViewState, label: 'Live Geo-Tracking', icon: Map },
                { id: 'TASKS' as ViewState, label: 'Task Management', icon: ClipboardList },
                { id: 'HR' as ViewState, label: 'HR & Payroll', icon: Users },
                { id: 'CHAT' as ViewState, label: 'Internal Chat', icon: MessageSquareText },
                { id: 'AI_ASSISTANT' as ViewState, label: 'AI Assistant', icon: MessageSquareMore },
              ];
          case UserRole.BRANCH_MANAGER:
              return [
                { id: 'MANAGER_DASHBOARD' as ViewState, label: 'Branch Overview', icon: LayoutDashboard },
                { id: 'MAP' as ViewState, label: 'Live Tracking', icon: Map },
                { id: 'TASKS' as ViewState, label: 'Team Tasks', icon: ClipboardList },
                { id: 'CHAT' as ViewState, label: 'Team Chat', icon: MessageSquareText },
                { id: 'AI_ASSISTANT' as ViewState, label: 'AI Helper', icon: MessageSquareMore },
              ];
          case UserRole.EMPLOYEE:
              return [
                { id: 'EMPLOYEE_PORTAL' as ViewState, label: 'My Portal', icon: UserCircle },
                { id: 'TASKS' as ViewState, label: 'My Tasks', icon: ClipboardList },
                { id: 'CHAT' as ViewState, label: 'Chat', icon: MessageSquareText },
              ];
          default:
              return [];
      }
  };

  const menuItems = getMenuItems();

  return (
    <div className="w-64 bg-white h-screen fixed left-0 top-0 shadow-lg flex flex-col z-20">
      <div className="p-6 border-b border-gray-100 flex justify-center">
        <Logo />
      </div>
      
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 text-center">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{userRole} VIEW</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive 
                  ? 'bg-red-50 text-srm-red shadow-sm font-medium' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <item.icon 
                size={20} 
                className={isActive ? 'text-srm-red' : 'text-gray-400 group-hover:text-gray-600'} 
              />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-srm-red transition-colors">
          <Settings size={20} />
          Settings
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-red-50 hover:text-srm-red mt-1 transition-colors">
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
