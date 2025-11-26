
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line 
} from 'recharts';
import { TrendingUp, Users, Store, AlertCircle } from 'lucide-react';

const data = [
  { name: 'Mon', sales: 4000, production: 2400 },
  { name: 'Tue', sales: 3000, production: 1398 },
  { name: 'Wed', sales: 2000, production: 9800 },
  { name: 'Thu', sales: 2780, production: 3908 },
  { name: 'Fri', sales: 1890, production: 4800 },
  { name: 'Sat', sales: 2390, production: 3800 },
  { name: 'Sun', sales: 3490, production: 4300 },
];

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Admin Dashboard</h2>
          <p className="text-gray-500 text-sm">Central Command for 25 Branches & Factory</p>
        </div>
        <div className="flex gap-3">
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold flex items-center">
                System Operational
            </span>
            <span className="text-sm text-gray-500 self-center">Last updated: Just now</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 bg-red-50 rounded-xl text-srm-red">
            <Store size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Branches</p>
            <h3 className="text-2xl font-bold text-gray-900">25</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 bg-orange-50 rounded-xl text-srm-orange">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Active Staff</p>
            <h3 className="text-2xl font-bold text-gray-900">482</h3>
            <span className="text-xs text-green-600 font-medium">96% Present</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Daily Sales</p>
            <h3 className="text-2xl font-bold text-gray-900">₹4.2L</h3>
            <span className="text-xs text-green-600 font-medium">+12% vs last week</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 bg-yellow-50 rounded-xl text-yellow-600">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Pending Tasks</p>
            <h3 className="text-2xl font-bold text-gray-900">14</h3>
            <span className="text-xs text-red-500 font-medium">3 Critical</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Production vs Sales</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} 
                    cursor={{fill: '#f9fafb'}}
                />
                <Bar dataKey="sales" name="Sales" fill="#EB3237" radius={[4, 4, 0, 0]} />
                <Bar dataKey="production" name="Production" fill="#F58232" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Attendance Trends</h3>
          <div className="h-80 w-full">
             <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} 
                />
                <Line type="monotone" dataKey="sales" stroke="#EB3237" strokeWidth={3} dot={{r: 4, fill: '#EB3237', strokeWidth: 2, stroke: '#fff'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
