/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTheme, getTheme } from '../context/ThemeContext';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    AreaChart, Area, CartesianGrid
} from 'recharts';
import {
    Calendar, DollarSign, TrendingUp, Activity,
    Clock, ChevronRight, CalendarCheck, Loader2
} from 'lucide-react';
import logoImage from '../assets/icon.png';
import { API_ENDPOINTS } from '../config/apiConfig';

interface StatCardProps {
    icon: any;
    label: string;
    value: string | number;
    trend?: string;
    color: string;
    theme: any;
    isDark: boolean;
}

const StatCard = ({ icon: Icon, label, value, trend, color, theme, isDark }: StatCardProps) => (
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
            background: color,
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
                    background: `linear-gradient(135deg, ${color}, ${color}99)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 8px 20px ${color}40`
                }}>
                    <Icon style={{ width: '24px', height: '24px', color: 'white' }} />
                </div>
                {trend && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        background: 'rgba(34, 197, 94, 0.15)',
                        border: '1px solid rgba(34, 197, 94, 0.2)'
                    }}>
                        <TrendingUp style={{ width: '12px', height: '12px', color: '#4ade80' }} />
                        <span style={{ fontSize: '12px', fontWeight: 600, color: '#4ade80' }}>{trend}</span>
                    </div>
                )}
            </div>
            <p style={{ color: theme.textMuted, fontSize: '13px', fontWeight: 500, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {label}
            </p>
            <h3 style={{ color: theme.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>{value}</h3>
        </div>
    </div>
);

export default function SchoolAdminHome() {
    const { user, token } = useAuth();
    const { isDark } = useTheme();
    const theme = getTheme(isDark);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                if (user?.schoolId) {
                    const response = await axios.get(API_ENDPOINTS.schoolStats(user.schoolId.toString()), {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setStats(response.data);
                } else {
                    throw new Error('No school ID');
                }
            } catch (error) {
                console.error('Error fetching stats:', error);
                setStats({
                    totalBookings: 0,
                    todayBookings: 0,
                    revenue: 0,
                    activeServices: 0,
                    chartData: [],
                    revenueData: [],
                    upcomingBookings: []
                });
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [user, token]);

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
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <img
                        src={logoImage}
                        alt="School Logo"
                        style={{ width: '56px', height: '56px', borderRadius: '14px', objectFit: 'cover' }}
                    />
                    <div>
                        <h1 style={{ color: theme.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>
                            School Dashboard
                        </h1>
                        <p style={{ color: theme.textSecondary, fontSize: '14px', margin: '4px 0 0' }}>
                            Welcome back! Here's what's happening today.
                        </p>
                    </div>
                </div>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 16px',
                    background: theme.card,
                    borderRadius: '12px',
                    border: `1px solid ${theme.cardBorder}`
                }}>
                    <Calendar style={{ width: '18px', height: '18px', color: '#818cf8' }} />
                    <span style={{ color: theme.text, fontSize: '14px', fontWeight: 500 }}>
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                    </span>
                </div>
            </div>

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '20px',
                marginBottom: '32px'
            }}>
                <StatCard icon={CalendarCheck} label="Total Bookings" value={stats?.totalBookings || 0} trend="+12%" color="#6366f1" theme={theme} isDark={isDark} />
                <StatCard icon={Clock} label="Today's Bookings" value={stats?.todayBookings || 0} trend="+5%" color="#8b5cf6" theme={theme} isDark={isDark} />
                <StatCard icon={DollarSign} label="Total Revenue" value={`₹${(stats?.revenue || 0).toLocaleString()}`} trend="+18%" color="#10b981" theme={theme} isDark={isDark} />
                <StatCard icon={Activity} label="Active Services" value={stats?.activeServices || 0} color="#f59e0b" theme={theme} isDark={isDark} />
            </div>

            {/* Charts Row */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                gap: '24px',
                marginBottom: '32px'
            }}>
                {/* Bookings Chart */}
                <div style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '20px',
                    padding: '24px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                        <h2 style={{ color: theme.text, fontSize: '18px', fontWeight: 600, margin: 0 }}>Weekly Bookings</h2>
                        <span style={{ color: theme.textMuted, fontSize: '13px' }}>This Week</span>
                    </div>
                    <div style={{ height: '240px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats?.chartData || []}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: theme.textMuted, fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: theme.textMuted, fontSize: 12 }} />
                                <Tooltip contentStyle={{ background: isDark ? '#1e293b' : '#fff', border: `1px solid ${theme.cardBorder}`, borderRadius: '12px', color: theme.text }} />
                                <defs>
                                    <linearGradient id="bookingGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#818cf8" />
                                        <stop offset="100%" stopColor="#6366f1" />
                                    </linearGradient>
                                </defs>
                                <Bar dataKey="bookings" fill="url(#bookingGradient)" radius={[6, 6, 0, 0]} maxBarSize={50} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Revenue Chart */}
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
                    <div style={{ height: '240px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats?.revenueData || []}>
                                <defs>
                                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: theme.textMuted, fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: theme.textMuted, fontSize: 12 }} tickFormatter={(v) => `₹${v}`} />
                                <Tooltip contentStyle={{ background: isDark ? '#1e293b' : '#fff', border: `1px solid ${theme.cardBorder}`, borderRadius: '12px', color: theme.text }} formatter={(value) => [`₹${value ?? 0}`, 'Revenue']} />
                                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#revenueGradient)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Upcoming Bookings Table */}
            <div style={{
                background: theme.card,
                backdropFilter: 'blur(20px)',
                border: `1px solid ${theme.cardBorder}`,
                borderRadius: '20px',
                overflow: 'hidden'
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '20px 24px',
                    borderBottom: `1px solid ${theme.cardBorder}`
                }}>
                    <h2 style={{ color: theme.text, fontSize: '18px', fontWeight: 600, margin: 0 }}>Upcoming Bookings</h2>
                    <button style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'none',
                        border: 'none',
                        color: '#818cf8',
                        fontSize: '13px',
                        fontWeight: 500,
                        cursor: 'pointer'
                    }}>
                        View All <ChevronRight style={{ width: '16px', height: '16px' }} />
                    </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: theme.tableBg }}>
                                <th style={{ padding: '14px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase' }}>ID</th>
                                <th style={{ padding: '14px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase' }}>Service</th>
                                <th style={{ padding: '14px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase' }}>Date & Time</th>
                                <th style={{ padding: '14px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase' }}>Parent</th>
                                <th style={{ padding: '14px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase' }}>Child</th>
                                <th style={{ padding: '14px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(stats?.upcomingBookings || []).map((booking: any) => (
                                <tr key={booking.id} style={{ borderBottom: `1px solid ${theme.cardBorder}` }}>
                                    <td style={{ padding: '16px 24px', color: theme.text, fontWeight: 600, fontSize: '14px' }}>#{booking.id.toString().padStart(4, '0')}</td>
                                    <td style={{ padding: '16px 24px', color: theme.text, fontSize: '14px' }}>{booking.service}</td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Calendar style={{ width: '14px', height: '14px', color: theme.textMuted }} />
                                            <span style={{ color: theme.text, fontSize: '14px' }}>{new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                            <span style={{ color: theme.textMuted, fontSize: '13px' }}>{booking.time}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 24px', color: theme.text, fontSize: '14px' }}>{booking.parent}</td>
                                    <td style={{ padding: '16px 24px', color: theme.text, fontSize: '14px' }}>{booking.child}</td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <span style={{
                                            padding: '6px 12px',
                                            borderRadius: '20px',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            background: booking.status === 'Confirmed' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(251, 191, 36, 0.15)',
                                            color: booking.status === 'Confirmed' ? '#4ade80' : '#fbbf24',
                                            border: `1px solid ${booking.status === 'Confirmed' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(251, 191, 36, 0.3)'}`
                                        }}>
                                            {booking.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {(!stats?.upcomingBookings || stats.upcomingBookings.length === 0) && (
                                <tr>
                                    <td colSpan={6} style={{ padding: '48px 24px', textAlign: 'center', color: theme.textMuted }}>No upcoming bookings found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
