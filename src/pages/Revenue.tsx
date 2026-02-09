/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTheme, getTheme } from '../context/ThemeContext';
import { DollarSign, TrendingUp, Calendar, Loader2, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
    ResponsiveContainer, CartesianGrid
} from 'recharts';
import { API_ENDPOINTS } from '../config/apiConfig';

export default function Revenue() {
    const { token, user } = useAuth();
    const { isDark } = useTheme();
    const theme = getTheme(isDark);
    const [loading, setLoading] = useState(true);
    const [revenueData, setRevenueData] = useState<any>({
        totalRevenue: 0,
        monthlyRevenue: 0,
        yearlyRevenue: 0,
        growth: 0,
        chartData: [],
        monthlyData: []
    });

    useEffect(() => {
        fetchRevenue();
    }, [token]);

    const fetchRevenue = async () => {
        try {
            const endpoint = user?.role === 'school_admin'
                ? API_ENDPOINTS.schoolRevenue(user.schoolId!.toString())
                : API_ENDPOINTS.adminRevenue;

            const response = await axios.get(endpoint, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRevenueData(response.data);
        } catch (error) {
            console.error('Error fetching revenue', error);
            // Mock data for demo
            setRevenueData({
                totalRevenue: 284500,
                monthlyRevenue: 45600,
                yearlyRevenue: 284500,
                growth: 12.5,
                chartData: [
                    { month: 'Jan', revenue: 32000 },
                    { month: 'Feb', revenue: 38000 },
                    { month: 'Mar', revenue: 42000 },
                    { month: 'Apr', revenue: 39000 },
                    { month: 'May', revenue: 45000 },
                    { month: 'Jun', revenue: 48000 },
                ],
                monthlyData: [
                    { week: 'Week 1', amount: 8500 },
                    { week: 'Week 2', amount: 12000 },
                    { week: 'Week 3', amount: 15000 },
                    { week: 'Week 4', amount: 10100 },
                ]
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
                <Loader2 style={{ width: '40px', height: '40px', color: '#818cf8', animation: 'spin 1s linear infinite' }} />
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 700, color: theme.text, margin: 0 }}>Revenue Analytics</h1>
                <p style={{ color: theme.textSecondary, marginTop: '8px' }}>Track your school's financial performance</p>
            </div>

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '20px',
                marginBottom: '32px'
            }}>
                {/* Total Revenue */}
                <div style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '20px',
                    padding: '24px',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        position: 'absolute',
                        top: '-50%',
                        right: '-50%',
                        width: '150px',
                        height: '150px',
                        background: '#10b981',
                        borderRadius: '50%',
                        filter: 'blur(60px)',
                        opacity: isDark ? 0.15 : 0.1
                    }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #10b981, #059669)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 20px rgba(16, 185, 129, 0.4)'
                            }}>
                                <DollarSign style={{ width: '24px', height: '24px', color: 'white' }} />
                            </div>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '4px 10px',
                                borderRadius: '20px',
                                background: revenueData.growth >= 0 ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                border: revenueData.growth >= 0 ? '1px solid rgba(34, 197, 94, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)'
                            }}>
                                {revenueData.growth >= 0 ?
                                    <ArrowUpRight style={{ width: '12px', height: '12px', color: '#4ade80' }} /> :
                                    <ArrowDownRight style={{ width: '12px', height: '12px', color: '#ef4444' }} />
                                }
                                <span style={{ fontSize: '12px', fontWeight: 600, color: revenueData.growth >= 0 ? '#4ade80' : '#ef4444' }}>
                                    {Math.abs(revenueData.growth)}%
                                </span>
                            </div>
                        </div>
                        <p style={{ color: theme.textMuted, fontSize: '13px', fontWeight: 500, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            Total Revenue
                        </p>
                        <h3 style={{ color: theme.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>
                            ₹{revenueData.totalRevenue.toLocaleString()}
                        </h3>
                    </div>
                </div>

                {/* Monthly Revenue */}
                <div style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '20px',
                    padding: '24px',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        position: 'absolute',
                        top: '-50%',
                        right: '-50%',
                        width: '150px',
                        height: '150px',
                        background: '#6366f1',
                        borderRadius: '50%',
                        filter: 'blur(60px)',
                        opacity: isDark ? 0.15 : 0.1
                    }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '12px',
                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 8px 20px rgba(99, 102, 241, 0.4)',
                            marginBottom: '16px'
                        }}>
                            <Calendar style={{ width: '24px', height: '24px', color: 'white' }} />
                        </div>
                        <p style={{ color: theme.textMuted, fontSize: '13px', fontWeight: 500, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            This Month
                        </p>
                        <h3 style={{ color: theme.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>
                            ₹{revenueData.monthlyRevenue.toLocaleString()}
                        </h3>
                    </div>
                </div>

                {/* Yearly Revenue */}
                <div style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '20px',
                    padding: '24px',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        position: 'absolute',
                        top: '-50%',
                        right: '-50%',
                        width: '150px',
                        height: '150px',
                        background: '#f59e0b',
                        borderRadius: '50%',
                        filter: 'blur(60px)',
                        opacity: isDark ? 0.15 : 0.1
                    }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '12px',
                            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 8px 20px rgba(245, 158, 11, 0.4)',
                            marginBottom: '16px'
                        }}>
                            <TrendingUp style={{ width: '24px', height: '24px', color: 'white' }} />
                        </div>
                        <p style={{ color: theme.textMuted, fontSize: '13px', fontWeight: 500, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            This Year
                        </p>
                        <h3 style={{ color: theme.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>
                            ₹{revenueData.yearlyRevenue.toLocaleString()}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                gap: '24px',
                marginBottom: '32px'
            }}>
                {/* Revenue Trend */}
                <div style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '20px',
                    padding: '24px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                        <h2 style={{ color: theme.text, fontSize: '18px', fontWeight: 600, margin: 0 }}>Revenue Trend</h2>
                        <span style={{ color: theme.textMuted, fontSize: '13px' }}>Last 6 Months</span>
                    </div>
                    <div style={{ height: '280px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenueData.chartData}>
                                <defs>
                                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: theme.textMuted, fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: theme.textMuted, fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                <Tooltip
                                    contentStyle={{ background: isDark ? '#1e293b' : '#fff', border: `1px solid ${theme.cardBorder}`, borderRadius: '12px', color: theme.text }}
                                    formatter={(value: number | undefined) => value != null ? [`₹${value.toLocaleString()}`, 'Revenue'] : ['N/A', 'Revenue']}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#revenueGradient)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Monthly Breakdown */}
                <div style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '20px',
                    padding: '24px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                        <h2 style={{ color: theme.text, fontSize: '18px', fontWeight: 600, margin: 0 }}>Monthly Breakdown</h2>
                        <span style={{ color: theme.textMuted, fontSize: '13px' }}>This Month</span>
                    </div>
                    <div style={{ height: '280px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={revenueData.monthlyData} barGap={8}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: theme.textMuted, fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: theme.textMuted, fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                <Tooltip
                                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }}
                                    contentStyle={{ background: isDark ? '#1e293b' : '#fff', border: `1px solid ${theme.cardBorder}`, borderRadius: '12px', color: theme.text }}
                                    formatter={(value: number | undefined) => value != null ? [`₹${value.toLocaleString()}`, 'Revenue'] : ['N/A', 'Revenue']}
                                />
                                <defs>
                                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#6366f1" />
                                        <stop offset="100%" stopColor="#8b5cf6" />
                                    </linearGradient>
                                </defs>
                                <Bar dataKey="amount" fill="url(#barGradient)" radius={[8, 8, 0, 0]} maxBarSize={60} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Revenue Summary */}
            <div style={{
                background: theme.card,
                backdropFilter: 'blur(20px)',
                border: `1px solid ${theme.cardBorder}`,
                borderRadius: '20px',
                padding: '24px'
            }}>
                <h2 style={{ color: theme.text, fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>Revenue Summary</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    <div style={{ padding: '16px', background: theme.input, borderRadius: '12px', border: `1px solid ${theme.inputBorder}` }}>
                        <p style={{ color: theme.textMuted, fontSize: '12px', marginBottom: '4px' }}>Average per Booking</p>
                        <p style={{ color: theme.text, fontSize: '20px', fontWeight: 700, margin: 0 }}>₹{(revenueData.totalRevenue / 156).toFixed(0)}</p>
                    </div>
                    <div style={{ padding: '16px', background: theme.input, borderRadius: '12px', border: `1px solid ${theme.inputBorder}` }}>
                        <p style={{ color: theme.textMuted, fontSize: '12px', marginBottom: '4px' }}>Total Bookings</p>
                        <p style={{ color: theme.text, fontSize: '20px', fontWeight: 700, margin: 0 }}>156</p>
                    </div>
                    <div style={{ padding: '16px', background: theme.input, borderRadius: '12px', border: `1px solid ${theme.inputBorder}` }}>
                        <p style={{ color: theme.textMuted, fontSize: '12px', marginBottom: '4px' }}>Growth Rate</p>
                        <p style={{ color: revenueData.growth >= 0 ? '#4ade80' : '#ef4444', fontSize: '20px', fontWeight: 700, margin: 0 }}>
                            {revenueData.growth >= 0 ? '+' : ''}{revenueData.growth}%
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
