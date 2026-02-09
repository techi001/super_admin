import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { Search, MapPin, Building2, ExternalLink, MoreHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';

interface School {
    id: number;
    name: string;
    city: string;
    address: string;
    type: string;
}

export default function SchoolStats() {
    const { token } = useAuth();
    const [schools, setSchools] = useState<School[]>([]);
    const [filter, setFilter] = useState('');
    const [loading, setLoading] = useState(true);

    const registrationData = [
        { month: 'Jan', count: 5 },
        { month: 'Feb', count: 8 },
        { month: 'Mar', count: 12 },
        { month: 'Apr', count: 4 },
        { month: 'May', count: 10 },
    ];

    const distributionData = [
        { name: 'Public', value: 400 },
        { name: 'Private', value: 300 },
        { name: 'Special', value: 300 },
        { name: 'Charter', value: 200 },
    ];
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];


    useEffect(() => {
        // Mock data
        setTimeout(() => {
            setSchools([
                { id: 1, name: 'Sunshine Academy', city: 'New York', address: '123 Sunshine Blvd, NY', type: 'Private' },
                { id: 2, name: 'Oakwood High', city: 'Los Angeles', address: '456 Oak Dr, CA', type: 'Public' },
                { id: 3, name: 'Maple Leaf School', city: 'Toronto', address: '789 Maple Ave, ON', type: 'Private' },
                { id: 4, name: 'Riverdale Special Needs', city: 'Chicago', address: '321 River Rd, IL', type: 'Special' },
            ]);
            setLoading(false);
        }, 1000);
    }, [token]);

    const filteredSchools = schools.filter(s =>
        s.name?.toLowerCase().includes(filter.toLowerCase()) ||
        s.city?.toLowerCase().includes(filter.toLowerCase())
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
                    <h1 className="text-3xl font-bold text-slate-900">Schools Directory</h1>
                    <p className="text-slate-500 mt-2">Manage partner schools and institutions.</p>
                </div>
                <div className="bg-white flex items-center px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm w-72 focus-within:ring-2 ring-emerald-100 transition-all">
                    <Search className="text-slate-400 mr-3" size={20} />
                    <input
                        type="text"
                        placeholder="Search schools..."
                        className="bg-transparent border-none outline-none w-full text-slate-700 placeholder-slate-400"
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Registration Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 col-span-2"
                >
                    <h2 className="text-lg font-bold text-slate-800 mb-4">New Registrations</h2>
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
                                <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]} barSize={50} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Type Distribution */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
                >
                    <h2 className="text-lg font-bold text-slate-800 mb-4">School Types</h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={distributionData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {distributionData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
                {filteredSchools.map((s) => (
                    <div key={s.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                        <div className="flex items-start justify-between mb-4">
                            <div className="p-3 rounded-xl bg-orange-50 text-orange-600">
                                <Building2 size={24} />
                            </div>
                            <button className="text-slate-400 hover:text-slate-600">
                                <MoreHorizontal size={20} />
                            </button>
                        </div>
                        <h3 className="font-bold text-lg text-slate-800 mb-1">{s.name}</h3>
                        <p className="text-sm text-emerald-600 font-medium bg-emerald-50 w-fit px-2 py-0.5 rounded-md mb-4">{s.type}</p>

                        <div className="space-y-2">
                            <div className="flex items-center text-slate-500 text-sm">
                                <MapPin size={16} className="mr-2 text-slate-400" />
                                {s.city}
                            </div>
                            <div className="flex items-center text-slate-500 text-sm truncate" title={s.address}>
                                <div className="min-w-[16px] mr-2"></div>
                                {s.address}
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-slate-50 flex justify-end">
                            <button className="text-sm font-medium text-slate-600 hover:text-indigo-600 flex items-center transition-colors">
                                View Details <ExternalLink size={14} className="ml-1" />
                            </button>
                        </div>
                    </div>
                ))}
            </motion.div>
        </div>
    );
}
