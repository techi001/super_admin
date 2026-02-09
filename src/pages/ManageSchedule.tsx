/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTheme, getTheme } from '../context/ThemeContext';
import { Calendar, Plus, X, Trash2, Loader2, AlertCircle, Clock } from 'lucide-react';
import { API_ENDPOINTS } from '../config/apiConfig';

interface Schedule {
    id: number;
    schoolId: number;
    serviceId?: number;
    blockedDate: string;
    reason: string;
    school?: { name: string };
    service?: { name: string };
}

export default function ManageSchedule() {
    const { token, user } = useAuth();
    const { isDark } = useTheme();
    const theme = getTheme(isDark);
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        blockedDate: '',
        reason: '',
        serviceId: ''
    });

    useEffect(() => {
        fetchSchedules();
    }, [token]);

    const fetchSchedules = async () => {
        try {
            const endpoint = user?.role === 'school_admin'
                ? API_ENDPOINTS.schoolSchedules(user.schoolId!.toString())
                : API_ENDPOINTS.adminSchedules;

            const response = await axios.get(endpoint, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSchedules(response.data);
        } catch (error) {
            console.error('Error fetching schedules', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.schoolId) {
            alert('School ID not found');
            return;
        }
        try {
            await axios.post(API_ENDPOINTS.schoolBlockDate(user.schoolId.toString()), {
                ...formData,
                serviceId: formData.serviceId ? Number(formData.serviceId) : null
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsModalOpen(false);
            setFormData({ blockedDate: '', reason: '', serviceId: '' });
            fetchSchedules();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Error blocking date');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to remove this blocked date?')) return;
        try {
            await axios.delete(API_ENDPOINTS.schoolScheduleById(id.toString()), {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchSchedules();
        } catch (error) {
            console.error('Error deleting schedule', error);
        }
    };

    const groupedSchedules = schedules.reduce((acc: any, schedule) => {
        const month = new Date(schedule.blockedDate).toLocaleString('en-US', { month: 'long', year: 'numeric' });
        if (!acc[month]) acc[month] = [];
        acc[month].push(schedule);
        return acc;
    }, {});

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
                <div>
                    <h1 style={{ fontSize: '28px', fontWeight: 700, color: theme.text, margin: 0 }}>School Schedule</h1>
                    <p style={{ color: theme.textSecondary, marginTop: '8px' }}>Manage blocked dates and schedule exceptions</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '12px 20px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        borderRadius: '12px',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '14px',
                        boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)'
                    }}
                >
                    <Plus style={{ width: '18px', height: '18px' }} />
                    Block Date
                </button>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                <div style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '16px',
                    padding: '20px',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{ position: 'absolute', top: '-20%', right: '-20%', width: '100px', height: '100px', background: '#ef4444', borderRadius: '50%', filter: 'blur(40px)', opacity: isDark ? 0.15 : 0.1 }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <AlertCircle style={{ width: '32px', height: '32px', color: '#ef4444', marginBottom: '12px' }} />
                        <p style={{ color: theme.textMuted, fontSize: '13px', marginBottom: '4px' }}>Blocked Dates</p>
                        <h3 style={{ color: theme.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>{schedules.length}</h3>
                    </div>
                </div>

                <div style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '16px',
                    padding: '20px',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{ position: 'absolute', top: '-20%', right: '-20%', width: '100px', height: '100px', background: '#10b981', borderRadius: '50%', filter: 'blur(40px)', opacity: isDark ? 0.15 : 0.1 }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <Clock style={{ width: '32px', height: '32px', color: '#10b981', marginBottom: '12px' }} />
                        <p style={{ color: theme.textMuted, fontSize: '13px', marginBottom: '4px' }}>This Month</p>
                        <h3 style={{ color: theme.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>
                            {schedules.filter(s => new Date(s.blockedDate).getMonth() === new Date().getMonth()).length}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Schedule List */}
            {Object.keys(groupedSchedules).length === 0 ? (
                <div style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '20px',
                    padding: '60px 20px',
                    textAlign: 'center'
                }}>
                    <Calendar style={{ width: '48px', height: '48px', color: theme.textMuted, margin: '0 auto 16px', opacity: 0.5 }} />
                    <p style={{ color: theme.textMuted, fontSize: '16px' }}>No blocked dates found. Add blocked dates to manage your schedule.</p>
                </div>
            ) : (
                Object.entries(groupedSchedules).map(([month, monthSchedules]: [string, any]) => (
                    <div key={month} style={{ marginBottom: '32px' }}>
                        <h2 style={{ color: theme.text, fontSize: '18px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Calendar style={{ width: '20px', height: '20px', color: '#818cf8' }} />
                            {month}
                        </h2>
                        <div style={{ display: 'grid', gap: '12px' }}>
                            {monthSchedules.map((schedule: Schedule) => (
                                <div key={schedule.id} style={{
                                    background: theme.card,
                                    backdropFilter: 'blur(20px)',
                                    border: `1px solid ${theme.cardBorder}`,
                                    borderRadius: '16px',
                                    padding: '20px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '16px'
                                }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                            <div style={{
                                                padding: '8px 12px',
                                                background: 'rgba(99, 102, 241, 0.1)',
                                                border: '1px solid rgba(99, 102, 241, 0.2)',
                                                borderRadius: '8px',
                                                color: '#818cf8',
                                                fontSize: '14px',
                                                fontWeight: 600
                                            }}>
                                                {new Date(schedule.blockedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </div>
                                            {schedule.service && (
                                                <span style={{
                                                    padding: '4px 8px',
                                                    background: 'rgba(139, 92, 246, 0.1)',
                                                    border: '1px solid rgba(139, 92, 246, 0.2)',
                                                    borderRadius: '6px',
                                                    color: '#a78bfa',
                                                    fontSize: '12px',
                                                    fontWeight: 600
                                                }}>
                                                    {schedule.service.name}
                                                </span>
                                            )}
                                            {user?.role === 'super_admin' && schedule.school && (
                                                <span style={{
                                                    padding: '4px 8px',
                                                    background: 'rgba(34, 197, 94, 0.1)',
                                                    border: '1px solid rgba(34, 197, 94, 0.2)',
                                                    borderRadius: '6px',
                                                    color: '#4ade80',
                                                    fontSize: '12px',
                                                    fontWeight: 600
                                                }}>
                                                    {schedule.school.name}
                                                </span>
                                            )}
                                        </div>
                                        <p style={{ color: theme.text, fontSize: '15px', fontWeight: 500, margin: 0 }}>{schedule.reason}</p>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(schedule.id)}
                                        style={{
                                            padding: '8px',
                                            borderRadius: '8px',
                                            border: '1px solid rgba(239, 68, 68, 0.3)',
                                            background: 'rgba(239, 68, 68, 0.1)',
                                            color: '#ef4444',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        <Trash2 style={{ width: '16px', height: '16px' }} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}

            {/* Block Date Modal */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 50,
                    padding: '24px'
                }}>
                    <div style={{
                        background: isDark ? '#1e293b' : '#ffffff',
                        borderRadius: '24px',
                        width: '100%',
                        maxWidth: '500px',
                        border: `1px solid ${theme.cardBorder}`,
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                    }}>
                        <div style={{ padding: '24px', borderBottom: `1px solid ${theme.cardBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <h2 style={{ color: theme.text, fontSize: '20px', fontWeight: 700, margin: 0 }}>Block Date</h2>
                            <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                                <X style={{ width: '20px', height: '20px', color: theme.textMuted }} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>
                                        Date to Block
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={formData.blockedDate}
                                        min={new Date().toISOString().split('T')[0]}
                                        onChange={e => setFormData({ ...formData, blockedDate: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '12px 14px',
                                            background: theme.input,
                                            border: `1px solid ${theme.inputBorder}`,
                                            borderRadius: '10px',
                                            color: theme.text,
                                            fontSize: '14px',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>
                                        Reason
                                    </label>
                                    <textarea
                                        required
                                        rows={3}
                                        value={formData.reason}
                                        onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '12px 14px',
                                            background: theme.input,
                                            border: `1px solid ${theme.inputBorder}`,
                                            borderRadius: '10px',
                                            color: theme.text,
                                            fontSize: '14px',
                                            outline: 'none',
                                            resize: 'vertical'
                                        }}
                                        placeholder="e.g., Public Holiday, Maintenance, etc."
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    style={{
                                        flex: 1,
                                        padding: '12px',
                                        background: theme.input,
                                        border: `1px solid ${theme.inputBorder}`,
                                        borderRadius: '10px',
                                        color: theme.text,
                                        fontSize: '14px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{
                                        flex: 1,
                                        padding: '12px',
                                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                        border: 'none',
                                        borderRadius: '10px',
                                        color: 'white',
                                        fontSize: '14px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    Block Date
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
