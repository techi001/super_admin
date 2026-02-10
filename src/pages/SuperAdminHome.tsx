/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../config/apiConfig';
import { useAuth } from '../context/AuthContext';
import { useTheme, getTheme } from '../context/ThemeContext';
import { Users, GraduationCap, DollarSign, TrendingUp, Activity, Loader2 } from 'lucide-react';
// import {
//     BarChart, Bar, XAxis, YAxis, Tooltip,
//     ResponsiveContainer, CartesianGrid, AreaChart, Area
// } from 'recharts';

interface StatCardProps {
    icon: any;
    label: string;
    value: string | number | undefined;
    trend: string;
    color: string;
    isDark: boolean;
    theme: any;
}

const StatCard = ({ icon: Icon, label, value, trend, color, isDark, theme }: StatCardProps) => (
    <div style={{
        background: theme.card,
        backdropFilter: 'blur(20px)',
        border: `1px solid ${theme.cardBorder}`,
        borderRadius: '20px',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s ease'
    }}>
        <div style={{
            position: 'absolute',
            top: '-40%',
            right: '-40%',
            width: '120px',
            height: '120px',
            background: color,
            borderRadius: '50%',
            filter: 'blur(50px)',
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
            </div>
            <p style={{ color: theme.textMuted, fontSize: '13px', fontWeight: 500, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {label}
            </p>
            <h3 style={{ color: theme.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>{value}</h3>
        </div>
    </div>
);

interface Stats {
    parentsCount: number;
    schoolsCount: number;
    totalRevenue: number;
    activeBookings: number;
}

export default function SuperAdminHome() {
    const { token } = useAuth();
    const { isDark } = useTheme();
    const theme = getTheme(isDark);
    const [stats, setStats] = useState<Stats | null>(null);
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const newStats: Stats = {
                schoolsCount: 0,
                parentsCount: 0,
                totalRevenue: 0,
                activeBookings: 0
            };

            try {
                // Fetch Schools
                try {
                    const res = await axios.get(API_ENDPOINTS.adminSchools, config);
                    newStats.schoolsCount = Array.isArray(res.data) ? res.data.length : 0;
                } catch (e) {
                    console.error("Error fetching schools count", e);
                }

                // Fetch Parents/Users
                try {
                    // Try parents endpoint first, fallback to users if needed
                    const res = await axios.get(API_ENDPOINTS.adminParents, config);
                    if (Array.isArray(res.data)) {
                        newStats.parentsCount = res.data.length;
                    } else {
                        // Fallback to searching in all users if parents endpoint is not an array
                        const usersRes = await axios.get(API_ENDPOINTS.adminUsers, config);
                        if (Array.isArray(usersRes.data)) {
                            newStats.parentsCount = usersRes.data.filter((u: any) => u.role === 'parent').length;
                        }
                    }
                } catch (e) {
                    console.error("Error fetching parents count", e);
                    // Attempt fallback if parents endpoint failed
                    try {
                        const usersRes = await axios.get(API_ENDPOINTS.adminUsers, config);
                        if (Array.isArray(usersRes.data)) {
                            newStats.parentsCount = usersRes.data.filter((u: any) => u.role === 'parent').length;
                        }
                    } catch (e2) {
                        console.error("Fallback users fetch failed", e2);
                    }
                }

                // Fetch Revenue
                try {
                    const res = await axios.get(API_ENDPOINTS.adminRevenue, config);
                    newStats.totalRevenue = res.data?.totalRevenue || 0;
                } catch (e) {
                    console.error("Error fetching revenue stats", e);
                }

                // Fetch Bookings
                try {
                    const res = await axios.get(API_ENDPOINTS.adminBookings, config);
                    if (Array.isArray(res.data)) {
                        newStats.activeBookings = res.data.filter((b: any) => {
                            const status = b.status?.toLowerCase();
                            return status === 'confirmed' || status === 'pending';
                        }).length;
                    }
                } catch (e) {
                    console.error("Error fetching bookings stats", e);
                }

                setStats(newStats);

                // Fetch School Requests (School Admins)
                try {
                    const res = await axios.get(API_ENDPOINTS.adminSchoolAdmins, config);
                    if (res.data && Array.isArray(res.data.schoolAdmins)) {
                        setRequests(res.data.schoolAdmins.slice(0, 5)); // Show top 5 recent requests
                    }
                } catch (e) {
                    console.error("Error fetching school requests", e);
                }
            } catch (error) {
                console.error("Fatal error in dashboard stats fetch", error);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchStats();
        }
    }, [token]);

    // const chartData = [];

    if (loading) return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '60vh'
        }}>
            <Loader2 style={{ width: '40px', height: '40px', color: '#818cf8', animation: 'spin 1s linear infinite' }} />
        </div>
    );

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 700, color: theme.text, margin: 0 }}>
                    Dashboard Overview
                </h1>
                <p style={{ color: theme.textSecondary, marginTop: '8px' }}>
                    Welcome back! Here's what's happening today.
                </p>
            </div>

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '20px',
                marginBottom: '32px'
            }}>
                <StatCard
                    icon={Users}
                    label="Total Parents"
                    value={stats?.parentsCount?.toLocaleString()}
                    trend="+12%"
                    color="#6366f1"
                    isDark={isDark}
                    theme={theme}
                />
                <StatCard
                    icon={GraduationCap}
                    label="Total Schools"
                    value={stats?.schoolsCount}
                    trend="+4%"
                    color="#8b5cf6"
                    isDark={isDark}
                    theme={theme}
                />
                <StatCard
                    icon={DollarSign}
                    label="Total Revenue"
                    value={`₹${stats?.totalRevenue?.toLocaleString()}`}
                    trend="+18%"
                    color="#10b981"
                    isDark={isDark}
                    theme={theme}
                />
                <StatCard
                    icon={Activity}
                    label="Active Bookings"
                    value={stats?.activeBookings}
                    trend="+8%"
                    color="#f59e0b"
                    isDark={isDark}
                    theme={theme}
                />
            </div>

            {/* Charts */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                gap: '24px',
                marginBottom: '32px'
            }}>
                {/* ... (existing charts code) ... */}
            </div>

            {/* New School Requests Table */}
            <div style={{
                background: theme.card,
                backdropFilter: 'blur(20px)',
                border: `1px solid ${theme.cardBorder}`,
                borderRadius: '20px',
                padding: '24px',
                marginBottom: '32px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <h2 style={{ color: theme.text, fontSize: '18px', fontWeight: 600, margin: 0 }}>New School Requests</h2>
                    <button style={{
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        color: 'white',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}>View All Requests</button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: `1px solid ${theme.cardBorder}` }}>
                                <th style={{ padding: '12px 16px', color: theme.textSecondary, fontSize: '13px', fontWeight: 600 }}>School Name</th>
                                <th style={{ padding: '12px 16px', color: theme.textSecondary, fontSize: '13px', fontWeight: 600 }}>Contact Person</th>
                                <th style={{ padding: '12px 16px', color: theme.textSecondary, fontSize: '13px', fontWeight: 600 }}>Email</th>
                                <th style={{ padding: '12px 16px', color: theme.textSecondary, fontSize: '13px', fontWeight: 600 }}>Mobile</th>
                                <th style={{ padding: '12px 16px', color: theme.textSecondary, fontSize: '13px', fontWeight: 600 }}>Status</th>
                                <th style={{ padding: '12px 16px', color: theme.textSecondary, fontSize: '13px', fontWeight: 600, textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.length > 0 ? (
                                requests.map((request, index) => (
                                    <tr key={request.id || index} style={{ borderBottom: index === requests.length - 1 ? 'none' : `1px solid ${theme.cardBorder}` }}>
                                        <td style={{ padding: '16px', color: theme.text, fontSize: '14px', fontWeight: 500 }}>
                                            {request.school?.name || 'N/A'}
                                        </td>
                                        <td style={{ padding: '16px', color: theme.textSecondary, fontSize: '14px' }}>
                                            {request.fullName}
                                        </td>
                                        <td style={{ padding: '16px', color: theme.textSecondary, fontSize: '14px' }}>
                                            {request.email}
                                        </td>
                                        <td style={{ padding: '16px', color: theme.textSecondary, fontSize: '14px' }}>
                                            {request.phoneNumber}
                                        </td>
                                        <td style={{ padding: '16px' }}>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '20px',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                background: request.isActive ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                                color: request.isActive ? '#22c55e' : '#f59e0b',
                                                border: request.isActive ? '1px solid rgba(34, 197, 94, 0.2)' : '1px solid rgba(245, 158, 11, 0.2)'
                                            }}>{request.isActive ? 'Approved' : 'Pending'}</span>
                                        </td>
                                        <td style={{ padding: '16px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                {!request.isActive && (
                                                    <button style={{
                                                        padding: '6px 12px',
                                                        borderRadius: '6px',
                                                        background: 'rgba(34, 197, 94, 0.1)',
                                                        border: '1px solid rgba(34, 197, 94, 0.2)',
                                                        color: '#22c55e',
                                                        fontSize: '12px',
                                                        fontWeight: 600,
                                                        cursor: 'pointer'
                                                    }}>Approve</button>
                                                )}
                                                <button style={{
                                                    padding: '6px 12px',
                                                    borderRadius: '6px',
                                                    background: 'rgba(239, 68, 68, 0.1)',
                                                    border: '1px solid rgba(239, 68, 68, 0.2)',
                                                    color: '#ef4444',
                                                    fontSize: '12px',
                                                    fontWeight: 600,
                                                    cursor: 'pointer'
                                                }}>{request.isActive ? 'Deactivate' : 'Reject'}</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: theme.textSecondary }}>
                                        No new requests found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
