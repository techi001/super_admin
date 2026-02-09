/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_ENDPOINTS } from '../config/apiConfig';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Search, Lock, Mail, Phone, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ParentStats() {
    const { token } = useAuth();
    const [parents, setParents] = useState<any[]>([]);
    const [filter, setFilter] = useState('');
    const [loading, setLoading] = useState(true);

    // Mock Data for Charts
    // Mock Data for Charts (To be replaced with API data later)
    const registrationData = [
        { month: 'Jan', count: 0 },
        { month: 'Feb', count: 0 },
        { month: 'Mar', count: 0 },
        { month: 'Apr', count: 0 },
        { month: 'May', count: 0 },
        { month: 'Jun', count: 0 },
    ];

    useEffect(() => {
        const fetchParents = async () => {
            try {
                const response = await axios.get(API_ENDPOINTS.adminParents, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setParents(response.data);
            } catch (error) {
                console.error('Error fetching parents:', error);
                setParents([]);
            } finally {
                setLoading(false);
            }
        };

        fetchParents();
    }, [token]);

    const handleResetPassword = async (userId: number) => {
        const newPassword = prompt("Enter new password:");
        if (newPassword) {
            try {
                // Mock API call
                console.log(`Resetting password for user ${userId} to ${newPassword}`);
                alert("Password reset successfully");
            } catch (e) {
                alert("Error resetting password");
            }
        }
    };

    const filteredParents = parents.filter(p =>
        p.username?.toLowerCase().includes(filter.toLowerCase()) ||
        p.mobileNumber?.includes(filter)
    );

    if (loading) return (
        <div className="flex items-center justify-center h-screen bg-slate-50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="space-y-8 p-8 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Parent Management</h1>
                    <p className="text-slate-500 mt-2">View and manage registered parents.</p>
                </div>
                <div className="bg-white flex items-center px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm w-72 focus-within:ring-2 ring-indigo-100 transition-all">
                    <Search className="text-slate-400 mr-3" size={20} />
                    <input
                        type="text"
                        placeholder="Search parents..."
                        className="bg-transparent border-none outline-none w-full text-slate-700 placeholder-slate-400"
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Chart Section */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-3 bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
                >
                    <h2 className="text-lg font-bold text-slate-800 mb-6">Registration Growth</h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={registrationData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                                <Tooltip
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* List Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-3"
                >
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact Info</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Join Date</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredParents.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
                                                    {p.username.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-slate-800">{p.username}</div>
                                                    <div className="text-xs text-slate-400">ID: #{p.id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center text-sm text-slate-600">
                                                    <Mail size={14} className="mr-2 text-slate-400" /> {p.email}
                                                </div>
                                                <div className="flex items-center text-sm text-slate-600">
                                                    <Phone size={14} className="mr-2 text-slate-400" /> {p.mobileNumber}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center text-sm text-slate-600 bg-slate-100 w-fit px-3 py-1 rounded-full">
                                                <Calendar size={14} className="mr-2 text-slate-500" />
                                                {new Date(p.joinDate).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => handleResetPassword(p.id)}
                                                className="px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors inline-flex items-center gap-1"
                                            >
                                                <Lock size={12} /> Reset Password
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredParents.length === 0 && (
                            <div className="p-8 text-center text-slate-500">
                                No parents found matching your search.
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
