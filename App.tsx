
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import GeoFenceMap from './components/GeoFenceMap';
import TaskBoard from './components/TaskBoard';
import HumanResources from './components/HumanResources';
import VoiceAssistant from './components/VoiceAssistant';
import ChatSystem from './components/ChatSystem';
import EmployeePortal from './components/EmployeePortal';
import ManagerDashboard from './components/ManagerDashboard';
import { ViewState, UserRole, Zone } from './types';
import { Bell, Search, User, ChevronDown } from 'lucide-react';

const INITIAL_ZONES: Zone[] = [
    { id: 'z1', name: 'Main Branch (Brough Rd)', lat: 11.3420, lng: 77.7250, radius: 400, color: '#16a34a' },
    { id: 'z2', name: 'Factory Unit (Perundurai)', lat: 11.2750, lng: 77.5850, radius: 800, color: '#ea580c' },
    { id: 'z3', name: 'Bhavani Outlet', lat: 11.4450, lng: 77.6850, radius: 300, color: '#2563eb' },
    { id: 'z4', name: 'Gobi Branch', lat: 11.4550, lng: 77.4350, radius: 300, color: '#9333ea' },
];

const App: React.FC = () => {
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(UserRole.SUPERADMIN);
  const [activeView, setActiveView] = useState<ViewState>('DASHBOARD');
  
  // Lifted state for Zones (Branches) so it can be shared across modules
  const [zones, setZones] = useState<Zone[]>(INITIAL_ZONES);

  // Reset view when role changes
  useEffect(() => {
      if (currentUserRole === UserRole.SUPERADMIN) setActiveView('DASHBOARD');
      else if (currentUserRole === UserRole.BRANCH_MANAGER) setActiveView('MANAGER_DASHBOARD');
      else if (currentUserRole === UserRole.EMPLOYEE) setActiveView('EMPLOYEE_PORTAL');
  }, [currentUserRole]);

  const renderContent = () => {
    switch (activeView) {
      case 'DASHBOARD': return <Dashboard />;
      case 'MANAGER_DASHBOARD': return <ManagerDashboard />;
      case 'EMPLOYEE_PORTAL': return <EmployeePortal />;
      case 'MAP': return <GeoFenceMap userRole={currentUserRole} zones={zones} setZones={setZones} />;
      case 'TASKS': return <TaskBoard availableBranches={zones} />;
      case 'HR': return <HumanResources branches={zones} />;
      case 'CHAT': return <ChatSystem />;
      case 'AI_ASSISTANT': return <VoiceAssistant />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar Navigation */}
      <Sidebar activeView={activeView} onChangeView={setActiveView} userRole={currentUserRole} />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col h-screen overflow-hidden">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 z-10 shrink-0 shadow-sm">
          
          {/* Search Bar (Hidden for Employee Mobile View ideally, but kept for consistency) */}
          <div className="relative w-96 hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search tasks, employees, or branches..." 
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-srm-red/20 focus:border-srm-red text-sm transition-all"
            />
          </div>

          {/* Right Actions & Role Switcher */}
          <div className="flex items-center gap-4">
            
            {/* DEMO ROLE SWITCHER */}
            <div className="hidden md:flex items-center gap-2 mr-4 bg-gray-100 rounded-lg p-1">
                <button 
                    onClick={() => setCurrentUserRole(UserRole.SUPERADMIN)}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${currentUserRole === UserRole.SUPERADMIN ? 'bg-white shadow text-srm-red' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Admin
                </button>
                <button 
                    onClick={() => setCurrentUserRole(UserRole.BRANCH_MANAGER)}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${currentUserRole === UserRole.BRANCH_MANAGER ? 'bg-white shadow text-srm-red' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Manager
                </button>
                 <button 
                    onClick={() => setCurrentUserRole(UserRole.EMPLOYEE)}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${currentUserRole === UserRole.EMPLOYEE ? 'bg-white shadow text-srm-red' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Employee
                </button>
            </div>

            <button className="relative p-2 text-gray-500 hover:bg-gray-50 rounded-full transition-colors">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-srm-red rounded-full border border-white"></span>
            </button>
            
            <div className="h-8 w-px bg-gray-200 mx-1"></div>
            
            <div className="flex items-center gap-3 pl-2 cursor-pointer hover:bg-gray-50 p-1.5 rounded-lg transition-colors group">
              <div className="w-8 h-8 rounded-full bg-srm-red text-white flex items-center justify-center font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
                {currentUserRole === UserRole.SUPERADMIN ? 'SA' : currentUserRole === UserRole.BRANCH_MANAGER ? 'BM' : 'RK'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-gray-800 leading-tight">
                    {currentUserRole === UserRole.SUPERADMIN ? 'Super Admin' : currentUserRole === UserRole.BRANCH_MANAGER ? 'Branch Manager' : 'Rajesh K.'}
                </p>
                <p className="text-xs text-gray-500">
                    {currentUserRole === UserRole.SUPERADMIN ? 'SRM HQ' : currentUserRole === UserRole.BRANCH_MANAGER ? 'Main Branch' : 'Sales Exec'}
                </p>
              </div>
              <ChevronDown size={14} className="text-gray-400" />
            </div>
          </div>
        </header>

        {/* Dynamic View Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative bg-gray-50/50">
          <div className="max-w-7xl mx-auto h-full">
            {renderContent()}
          </div>
        </main>

      </div>
    </div>
  );
};

export default App;
