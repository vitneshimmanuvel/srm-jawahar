
import React, { useState } from 'react';
import { Download, Search, Filter, Plus, DollarSign, Wallet, Users, X, Pencil, MapPin, FileText, Trash2 } from 'lucide-react';
import { Employee, Zone } from '../types';

const initialEmployees: Employee[] = [
    { id: 'E001', name: 'Rajesh Kumar', designation: 'Branch Manager', status: 'Present', checkInTime: '08:55 AM', location: 'Main Branch (Brough Rd)', branch: 'Main Branch (Brough Rd)', salary: 45000 },
    { id: 'E002', name: 'Priya Sundar', designation: 'Sales Executive', status: 'Present', checkInTime: '09:10 AM', location: 'Main Branch (Brough Rd)', branch: 'Main Branch (Brough Rd)', salary: 28000 },
    { id: 'E003', name: 'Amit Singh', designation: 'Production Head', status: 'On Leave', location: '-', branch: 'Factory Unit (Perundurai)', salary: 52000 },
    { id: 'E004', name: 'Sara Khan', designation: 'Accountant', status: 'Absent', location: '-', branch: 'Main Branch (Brough Rd)', salary: 35000 },
    { id: 'E005', name: 'Manoj P.', designation: 'Delivery Agent', status: 'Present', checkInTime: '08:30 AM', location: 'Transit', branch: 'Bhavani Outlet', salary: 22000 },
];

interface HumanResourcesProps {
    branches?: Zone[];
}

const HumanResources: React.FC<HumanResourcesProps> = ({ branches = [] }) => {
    const [viewMode, setViewMode] = useState<'employees' | 'payroll'>('employees');
    const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isProcessingPayroll, setIsProcessingPayroll] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    
    // Form State
    const [formData, setFormData] = useState({
        name: '',
        designation: '',
        branch: '',
        salary: '',
        status: 'Present'
    });

    const handleEditClick = (emp: Employee) => {
        setEditingId(emp.id);
        setFormData({
            name: emp.name,
            designation: emp.designation,
            branch: emp.branch,
            salary: emp.salary?.toString() || '',
            status: emp.status
        });
        setIsAddModalOpen(true);
    };

    const handleAddEmployee = () => {
        if (!formData.name || !formData.designation) return;

        if (editingId) {
            // Update existing
            setEmployees(prev => prev.map(emp => 
                emp.id === editingId 
                ? { 
                    ...emp, 
                    name: formData.name, 
                    designation: formData.designation, 
                    branch: formData.branch,
                    salary: parseInt(formData.salary) || 0,
                    status: formData.status as any
                  } 
                : emp
            ));
        } else {
            // Add new
            const newEmp: Employee = {
                id: `E00${employees.length + 1}`,
                name: formData.name,
                designation: formData.designation,
                status: formData.status as any,
                location: formData.status === 'Present' ? formData.branch : '-',
                branch: formData.branch,
                checkInTime: '-',
                salary: parseInt(formData.salary) || 0
            };
            setEmployees([...employees, newEmp]);
        }
        
        setIsAddModalOpen(false);
        setEditingId(null);
        setFormData({ name: '', designation: '', branch: '', salary: '', status: 'Present' });
    };

    const handleDeleteEmployee = (id: string) => {
        if(confirm('Are you sure you want to remove this employee?')) {
            setEmployees(prev => prev.filter(e => e.id !== id));
        }
    };

    const generateSalarySlip = (employee: Employee) => {
        if (!employee.salary) return;
        
        const basic = Math.round(employee.salary * 0.4);
        const hra = Math.round(employee.salary * 0.2);
        const allowances = Math.round(employee.salary * 0.3);
        const pf = Math.round(basic * 0.12);
        const tax = Math.round(employee.salary > 50000 ? employee.salary * 0.1 : 0);
        const netPay = employee.salary - pf - tax;

        const slipContent = `
SRM SWEETS & CAKES - SALARY SLIP
--------------------------------
Employee: ${employee.name} (${employee.id})
Designation: ${employee.designation}
Branch: ${employee.branch}
Month: October 2023

EARNINGS
--------------------------------
Basic Pay:      ₹${basic}
HRA:            ₹${hra}
Allowances:     ₹${allowances}
Special Pay:    ₹${employee.salary - basic - hra - allowances}

Gross Salary:   ₹${employee.salary}

DEDUCTIONS
--------------------------------
PF (12%):       ₹${pf}
Income Tax:     ₹${tax}

--------------------------------
NET PAYABLE:    ₹${netPay}
--------------------------------

Generated on: ${new Date().toLocaleDateString()}
        `;

        const blob = new Blob([slipContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Salary_Slip_${employee.name.replace(/\s+/g, '_')}_Oct2023.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        alert(`Salary slip generated for ${employee.name}`);
    };

    const totalPayroll = employees.reduce((acc, curr) => acc + (curr.salary || 0), 0);

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">HR & Payroll</h2>
                    <p className="text-gray-500 text-sm">Manage {employees.length} employees across {branches.length || 25} branches</p>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="bg-srm-red text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 flex items-center gap-2 shadow-sm transition-colors"
                    >
                        <Plus size={18} /> Add Employee
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Staff</p>
                        <h3 className="text-2xl font-bold text-gray-900">{employees.length}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                        <Wallet size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Monthly Payroll</p>
                        <h3 className="text-2xl font-bold text-gray-900">₹{(totalPayroll / 100000).toFixed(2)}L</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Avg Salary</p>
                        <h3 className="text-2xl font-bold text-gray-900">₹{Math.round(totalPayroll / employees.length).toLocaleString()}</h3>
                    </div>
                </div>
            </div>

            {/* View Toggle */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="flex border-b border-gray-100">
                    <button 
                        onClick={() => setViewMode('employees')}
                        className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${viewMode === 'employees' ? 'border-srm-red text-srm-red bg-red-50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        Employee Directory
                    </button>
                    <button 
                         onClick={() => setViewMode('payroll')}
                         className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${viewMode === 'payroll' ? 'border-srm-red text-srm-red bg-red-50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        Payroll Management
                    </button>
                </div>

                {/* Toolbar */}
                <div className="p-4 border-b border-gray-100 flex gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input 
                            type="text" 
                            placeholder="Search employees..." 
                            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-srm-red/20"
                        />
                    </div>
                    <button className="px-3 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 flex items-center gap-2 text-sm">
                        <Filter size={16} /> Filter
                    </button>
                     <button className="px-3 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 flex items-center gap-2 text-sm">
                        <Download size={16} /> Export
                    </button>
                </div>

                {/* Table Content */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                                <th className="px-6 py-4 font-semibold">Employee Name</th>
                                <th className="px-6 py-4 font-semibold">Designation</th>
                                <th className="px-6 py-4 font-semibold">Branch</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                {viewMode === 'payroll' ? (
                                    <>
                                        <th className="px-6 py-4 font-semibold">Base Salary</th>
                                        <th className="px-6 py-4 font-semibold">Net Pay</th>
                                        <th className="px-6 py-4 font-semibold">Slip</th>
                                    </>
                                ) : (
                                    <>
                                        <th className="px-6 py-4 font-semibold">Check-In</th>
                                        <th className="px-6 py-4 font-semibold text-right">Actions</th>
                                    </>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {employees.map((emp) => (
                                <tr key={emp.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-srm-orange text-white flex items-center justify-center font-bold text-xs">
                                                {emp.name.split(' ').map(n=>n[0]).join('')}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900">{emp.name}</p>
                                                <p className="text-xs text-gray-500">{emp.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{emp.designation}</td>
                                    <td className="px-6 py-4">
                                        <span className="flex items-center gap-1.5 text-gray-600">
                                            <MapPin size={14} className="text-gray-400" />
                                            {emp.branch}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                            emp.status === 'Present' ? 'bg-green-100 text-green-700' : 
                                            emp.status === 'Absent' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                        }`}>
                                            {emp.status}
                                        </span>
                                    </td>
                                    
                                    {viewMode === 'payroll' ? (
                                        <>
                                            <td className="px-6 py-4 text-gray-900 font-medium">₹{emp.salary?.toLocaleString()}</td>
                                            <td className="px-6 py-4 text-green-600 font-bold">₹{Math.round((emp.salary || 0) * 0.88).toLocaleString()}</td>
                                            <td className="px-6 py-4">
                                                <button 
                                                    onClick={() => generateSalarySlip(emp)}
                                                    className="text-gray-400 hover:text-srm-red flex items-center gap-1 text-xs font-medium transition-colors"
                                                >
                                                    <FileText size={16} /> Generate
                                                </button>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td className="px-6 py-4 text-gray-600 font-mono text-xs">{emp.checkInTime}</td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button 
                                                        onClick={() => handleEditClick(emp)}
                                                        className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteEmployee(emp.id)}
                                                        className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Payroll Process Action */}
            {viewMode === 'payroll' && (
                <div className="flex justify-end">
                    <button 
                        onClick={() => {
                            setIsProcessingPayroll(true);
                            setTimeout(() => {
                                setIsProcessingPayroll(false);
                                alert("Payroll processed successfully! Slips sent to email.");
                            }, 2000);
                        }}
                        className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-200 transition-all flex items-center gap-2"
                    >
                       {isProcessingPayroll ? 'Processing...' : 'Run Payroll for October'}
                    </button>
                </div>
            )}

            {/* Add/Edit Employee Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 m-4 animate-in zoom-in-95">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-800">
                                {editingId ? 'Edit Employee Details' : 'Add New Employee'}
                            </h3>
                            <button onClick={() => { setIsAddModalOpen(false); setEditingId(null); setFormData({ name: '', designation: '', branch: '', salary: '', status: 'Present' }); }} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input 
                                    type="text" 
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                                    <input 
                                        type="text" 
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none"
                                        value={formData.designation}
                                        onChange={(e) => setFormData({...formData, designation: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Salary (₹)</label>
                                    <input 
                                        type="number" 
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none"
                                        value={formData.salary}
                                        onChange={(e) => setFormData({...formData, salary: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                                <select 
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none bg-white"
                                    value={formData.branch}
                                    onChange={(e) => setFormData({...formData, branch: e.target.value})}
                                >
                                    <option value="">Select Branch</option>
                                    {branches.length > 0 ? (
                                        branches.map(z => <option key={z.id} value={z.name}>{z.name}</option>)
                                    ) : (
                                        <>
                                            <option value="Main Branch (Brough Rd)">Main Branch (Brough Rd)</option>
                                            <option value="Factory Unit (Perundurai)">Factory Unit (Perundurai)</option>
                                            <option value="Bhavani Outlet">Bhavani Outlet</option>
                                        </>
                                    )}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select 
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-srm-red/20 outline-none bg-white"
                                    value={formData.status}
                                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                                >
                                    <option value="Present">Present</option>
                                    <option value="Absent">Absent</option>
                                    <option value="On Leave">On Leave</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-8">
                            <button onClick={() => { setIsAddModalOpen(false); setEditingId(null); }} className="flex-1 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                            <button onClick={handleAddEmployee} className="flex-1 px-4 py-2 bg-srm-red text-white rounded-lg hover:bg-red-700 transition-colors shadow-lg shadow-red-200">
                                {editingId ? 'Save Changes' : 'Add Employee'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HumanResources;
