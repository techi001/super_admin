/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTheme, getTheme } from '../context/ThemeContext';
import { Calendar, Search, Loader2, CheckCircle, Clock, XCircle, Filter } from 'lucide-react';
import { API_ENDPOINTS } from '../config/apiConfig';

interface Booking {
    id: number;
    date: string;
    time?: string;
    status: string;
    service?: { name: string };
    school?: { name: string };
    parent?: { fatherName: string; motherName: string };
    child?: { name: string };
}

export default function BookingList() {
    const { token } = useAuth();
    const { isDark } = useTheme();
    const theme = getTheme(isDark);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchBookings();
    }, [token]);

    const fetchBookings = async () => {
        try {
            const response = await axios.get(API_ENDPOINTS.adminBookings, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBookings(response.data);
        } catch (error) {
            console.error('Error fetching bookings', error);
            // Mock data for demo
            setBookings([
                { id: 1, date: '2026-01-17', time: '10:00 AM', status: 'confirmed', service: { name: 'Speech Therapy' }, school: { name: 'Happy Kids School' }, parent: { fatherName: 'John Doe', motherName: 'Jane Doe' }, child: { name: 'Emma' } },
                { id: 2, date: '2026-01-17', time: '11:30 AM', status: 'pending', service: { name: 'Occupational Therapy' }, school: { name: 'Bright Future Academy' }, parent: { fatherName: 'Mike Smith', motherName: 'Sarah Smith' }, child: { name: 'Liam' } },
                { id: 3, date: '2026-01-18', time: '09:00 AM', status: 'confirmed', service: { name: 'Behavioral Therapy' }, school: { name: 'Happy Kids School' }, parent: { fatherName: 'Robert Wilson', motherName: 'Emily Wilson' }, child: { name: 'Sophia' } },
                { id: 4, date: '2026-01-18', time: '02:00 PM', status: 'cancelled', service: { name: 'Speech Therapy' }, school: { name: 'Little Stars School' }, parent: { fatherName: 'David Brown', motherName: 'Lisa Brown' }, child: { name: 'Oliver' } },
                { id: 5, date: '2026-01-19', time: '10:30 AM', status: 'pending', service: { name: 'Physical Therapy' }, school: { name: 'Bright Future Academy' }, parent: { fatherName: 'James Taylor', motherName: 'Amanda Taylor' }, child: { name: 'Ava' } },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status.toLowerCase()) {
            case 'confirmed': return { bg: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', border: 'rgba(34, 197, 94, 0.3)', icon: CheckCircle };
            case 'pending': return { bg: 'rgba(251, 191, 36, 0.15)', color: '#fbbf24', border: 'rgba(251, 191, 36, 0.3)', icon: Clock };
            case 'cancelled': return { bg: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: 'rgba(239, 68, 68, 0.3)', icon: XCircle };
            default: return { bg: 'rgba(100, 116, 139, 0.15)', color: '#94a3b8', border: 'rgba(100, 116, 139, 0.3)', icon: Clock };
        }
    };

    const filteredBookings = bookings.filter(booking => {
        const matchesSearch =
            booking.service?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            booking.school?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            booking.child?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            booking.parent?.fatherName?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || booking.status.toLowerCase() === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const stats = {
        total: bookings.length,
        confirmed: bookings.filter(b => b.status.toLowerCase() === 'confirmed').length,
        pending: bookings.filter(b => b.status.toLowerCase() === 'pending').length,
        cancelled: bookings.filter(b => b.status.toLowerCase() === 'cancelled').length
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
                <h1 style={{ fontSize: '28px', fontWeight: 700, color: theme.text, margin: 0 }}>Bookings</h1>
                <p style={{ color: theme.textSecondary, marginTop: '8px' }}>Manage all booking requests</p>
            </div>

            {/* Stats */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '16px',
                marginBottom: '24px'
            }}>
                {[
                    { label: 'Total', value: stats.total, color: '#6366f1' },
                    { label: 'Confirmed', value: stats.confirmed, color: '#10b981' },
                    { label: 'Pending', value: stats.pending, color: '#f59e0b' },
                    { label: 'Cancelled', value: stats.cancelled, color: '#ef4444' },
                ].map((stat, i) => (
                    <div key={i} style={{
                        background: theme.card,
                        backdropFilter: 'blur(20px)',
                        border: `1px solid ${theme.cardBorder}`,
                        borderRadius: '16px',
                        padding: '20px',
                        textAlign: 'center'
                    }}>
                        <p style={{ color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>{stat.label}</p>
                        <p style={{ color: stat.color, fontSize: '28px', fontWeight: 700, margin: 0 }}>{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div style={{
                display: 'flex',
                gap: '16px',
                marginBottom: '24px',
                flexWrap: 'wrap'
            }}>
                {/* Search */}
                <div style={{
                    flex: 1,
                    minWidth: '250px',
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '12px',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                }}>
                    <Search style={{ width: '18px', height: '18px', color: theme.textMuted }} />
                    <input
                        type="text"
                        placeholder="Search bookings..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            flex: 1,
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            color: theme.text,
                            fontSize: '14px'
                        }}
                    />
                </div>

                {/* Status Filter */}
                <div style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '12px',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                }}>
                    <Filter style={{ width: '18px', height: '18px', color: theme.textMuted }} />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            color: theme.text,
                            fontSize: '14px',
                            cursor: 'pointer'
                        }}
                    >
                        <option value="all">All Status</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="pending">Pending</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            {/* Bookings Table */}
            <div style={{
                background: theme.card,
                backdropFilter: 'blur(20px)',
                border: `1px solid ${theme.cardBorder}`,
                borderRadius: '20px',
                overflow: 'hidden'
            }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: theme.tableBg }}>
                                <th style={{ padding: '16px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>ID</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Service</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>School</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date & Time</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Parent / Child</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBookings.map((booking) => {
                                const statusStyle = getStatusStyle(booking.status);
                                const StatusIcon = statusStyle.icon;
                                return (
                                    <tr key={booking.id} style={{ borderBottom: `1px solid ${theme.cardBorder}` }}>
                                        <td style={{ padding: '16px 24px', color: theme.text, fontWeight: 600, fontSize: '14px' }}>
                                            #{booking.id.toString().padStart(4, '0')}
                                        </td>
                                        <td style={{ padding: '16px 24px', color: theme.text, fontSize: '14px' }}>
                                            {booking.service?.name || '-'}
                                        </td>
                                        <td style={{ padding: '16px 24px', color: theme.textSecondary, fontSize: '14px' }}>
                                            {booking.school?.name || '-'}
                                        </td>
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <Calendar style={{ width: '14px', height: '14px', color: theme.textMuted }} />
                                                <span style={{ color: theme.text, fontSize: '14px' }}>
                                                    {new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                </span>
                                                <span style={{ color: theme.textMuted, fontSize: '13px' }}>{booking.time}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ color: theme.text, fontSize: '14px' }}>{booking.parent?.fatherName || '-'}</div>
                                            <div style={{ color: theme.textMuted, fontSize: '13px' }}>{booking.child?.name}</div>
                                        </td>
                                        <td style={{ padding: '16px 24px' }}>
                                            <span style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                padding: '6px 12px',
                                                borderRadius: '20px',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                background: statusStyle.bg,
                                                color: statusStyle.color,
                                                border: `1px solid ${statusStyle.border}`,
                                                textTransform: 'capitalize'
                                            }}>
                                                <StatusIcon style={{ width: '12px', height: '12px' }} />
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filteredBookings.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ padding: '48px 24px', textAlign: 'center', color: theme.textMuted }}>
                                        No bookings found.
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
