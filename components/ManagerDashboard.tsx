
import React from 'react';
import { Users, AlertTriangle, CheckCircle2, Clock, CalendarDays, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

const ManagerDashboard: React.FC = () => {
  const attendanceData = [
    { day: 'Mon', present: 22, absent: 2 },
    { day: 'Tue', present: 24, absent: 0 },
    { day: 'Wed', present: 21, absent: 3 },
    { day: 'Thu', present: 23, absent: 1 },
    { day: 'Fri', present: 20, absent: 4 },
  ];

  return (
    <div className="space-y-6 animate-in fade-in">
        <div className="flex justify-between items-center">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Main Branch Dashboard</h2>
                <p className="text-gray-500 text-sm">Welcome back, Manager</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                <CalendarDays size={16} />
                <span>Today, Oct 24</span>
            </div>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Users size={80} />
                </div>
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                        <CheckCircle2 size={20} />
                    </div>
                    <span className="font-semibold text-gray-600">Present Today</span>
                </div>
                <h3 className="text-3xl font-bold text-gray-800">22<span className="text-lg text-gray-400 font-medium">/24</span></h3>
                <p className="text-xs text-green-600 mt-2 font-medium">92% Attendance Rate</p>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                 <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <AlertTriangle size={80} />
                </div>
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-red-100 text-srm-red rounded-lg">
                        <AlertTriangle size={20} />
                    </div>
                    <span className="font-semibold text-gray-600">Issues / Alerts</span>
                </div>
                <h3 className="text-3xl font-bold text-gray-800">3</h3>
                <p className="text-xs text-red-500 mt-2 font-medium">2 Late Entry, 1 No-show</p>
            </div>

             <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                 <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <TrendingUp size={80} />
                </div>
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-orange-100 text-srm-orange rounded-lg">
                        <Clock size={20} />
                    </div>
                    <span className="font-semibold text-gray-600">Pending Tasks</span>
                </div>
                <h3 className="text-3xl font-bold text-gray-800">8</h3>
                <p className="text-xs text-gray-500 mt-2 font-medium">Due by 5:00 PM</p>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Live Team Status List */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-96">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold text-gray-800">Team Status</h3>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full animate-pulse">Live</span>
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                    {[1,2,3,4,5,6].map((i) => (
                        <div key={i} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500">
                                        E{i}
                                    </div>
                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-800">Employee {i}</p>
                                    <p className="text-xs text-gray-500">Sales Counter {i}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-mono font-medium text-gray-800">09:02 AM</p>
                                <p className="text-[10px] text-green-600 bg-green-50 px-1.5 py-0.5 rounded">In Branch</p>
                            </div>
                        </div>
                    ))}
                     <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors bg-red-50/50">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center font-bold text-srm-red">
                                        X
                                    </div>
                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></div>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-800">Ravi Kumar</p>
                                    <p className="text-xs text-gray-500">Logistics</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-mono font-medium text-red-600">LATE</p>
                                <p className="text-[10px] text-red-600 bg-red-50 px-1.5 py-0.5 rounded">Not Checked In</p>
                            </div>
                        </div>
                </div>
            </div>

             {/* Weekly Attendance Chart */}
             <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-bold text-gray-800 mb-6">Weekly Attendance Trend</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={attendanceData}>
                            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                            <Tooltip cursor={{fill: '#f3f4f6'}} />
                            <Bar dataKey="present" fill="#EB3237" radius={[4, 4, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
             </div>
        </div>
    </div>
  );
};

export default ManagerDashboard;
