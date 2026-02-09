/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTheme, getTheme } from '../context/ThemeContext';
import { Plus, Edit, Trash2, X, Stethoscope, Loader2, DollarSign, Clock } from 'lucide-react';
import { API_ENDPOINTS } from '../config/apiConfig';

interface Service {
    id: number;
    name: string;
    description?: string;
    duration: number;
    price: number;
    schoolId?: number;
}

export default function ManageServices() {
    const { token, user } = useAuth();
    const { isDark } = useTheme();
    const theme = getTheme(isDark);
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingService, setEditingService] = useState<Service | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        duration: '',
        price: ''
    });

    useEffect(() => {
        fetchServices();
    }, [token]);

    const fetchServices = async () => {
        try {
            const endpoint = user?.role === 'school_admin'
                ? API_ENDPOINTS.schoolServices(user.schoolId!.toString())
                : API_ENDPOINTS.adminServices;

            const response = await axios.get(endpoint, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setServices(response.data);
        } catch (error) {
            console.error('Error fetching services', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user?.schoolId) {
            alert('School ID is required');
            return;
        }

        try {
            const serviceData = {
                ...formData,
                duration: Number(formData.duration),
                price: Number(formData.price),
                schoolId: user.schoolId
            };

            if (editingService) {
                await axios.put(API_ENDPOINTS.schoolServiceById(editingService.id.toString()), serviceData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post(API_ENDPOINTS.schoolService(user.schoolId.toString()), serviceData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            setIsModalOpen(false);
            setEditingService(null);
            setFormData({ name: '', description: '', duration: '', price: '' });
            fetchServices();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Error saving service');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this service?')) return;
        try {
            await axios.delete(API_ENDPOINTS.schoolServiceById(id.toString()), {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchServices();
        } catch (error) {
            console.error('Error deleting service', error);
        }
    };

    const openEditModal = (service: Service) => {
        setEditingService(service);
        setFormData({
            name: service.name,
            description: service.description || '',
            duration: service.duration.toString(),
            price: service.price.toString()
        });
        setIsModalOpen(true);
    };

    const totalRevenue = services.reduce((sum, service) => sum + service.price, 0);
    const avgDuration = services.length > 0 ? services.reduce((sum, s) => sum + s.duration, 0) / services.length : 0;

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
                    <h1 style={{ fontSize: '28px', fontWeight: 700, color: theme.text, margin: 0 }}>School Services</h1>
                    <p style={{ color: theme.textSecondary, marginTop: '8px' }}>Manage therapy and consultation services</p>
                </div>
                <button
                    onClick={() => {
                        setEditingService(null);
                        setFormData({ name: '', description: '', duration: '', price: '' });
                        setIsModalOpen(true);
                    }}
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
                    Add Service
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
                    <div style={{ position: 'absolute', top: '-20%', right: '-20%', width: '100px', height: '100px', background: '#6366f1', borderRadius: '50%', filter: 'blur(40px)', opacity: isDark ? 0.15 : 0.1 }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <Stethoscope style={{ width: '32px', height: '32px', color: '#818cf8', marginBottom: '12px' }} />
                        <p style={{ color: theme.textMuted, fontSize: '13px', marginBottom: '4px' }}>Total Services</p>
                        <h3 style={{ color: theme.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>{services.length}</h3>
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
                        <DollarSign style={{ width: '32px', height: '32px', color: '#4ade80', marginBottom: '12px' }} />
                        <p style={{ color: theme.textMuted, fontSize: '13px', marginBottom: '4px' }}>Avg Price</p>
                        <h3 style={{ color: theme.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>
                            ₹{services.length > 0 ? Math.round(totalRevenue / services.length) : 0}
                        </h3>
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
                    <div style={{ position: 'absolute', top: '-20%', right: '-20%', width: '100px', height: '100px', background: '#f59e0b', borderRadius: '50%', filter: 'blur(40px)', opacity: isDark ? 0.15 : 0.1 }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <Clock style={{ width: '32px', height: '32px', color: '#fbbf24', marginBottom: '12px' }} />
                        <p style={{ color: theme.textMuted, fontSize: '13px', marginBottom: '4px' }}>Avg Duration</p>
                        <h3 style={{ color: theme.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>{Math.round(avgDuration)}m</h3>
                    </div>
                </div>
            </div>

            {/* Services Grid */}
            {services.length === 0 ? (
                <div style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '20px',
                    padding: '60px 20px',
                    textAlign: 'center'
                }}>
                    <Stethoscope style={{ width: '48px', height: '48px', color: theme.textMuted, margin: '0 auto 16px', opacity: 0.5 }} />
                    <p style={{ color: theme.textMuted, fontSize: '16px' }}>No services available. Add services to get started.</p>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                    gap: '20px'
                }}>
                    {services.map((service) => (
                        <div key={service.id} style={{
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
                                top: '-30%',
                                right: '-30%',
                                width: '120px',
                                height: '120px',
                                background: '#6366f1',
                                borderRadius: '50%',
                                filter: 'blur(50px)',
                                opacity: isDark ? 0.1 : 0.08
                            }} />

                            <div style={{ position: 'relative', zIndex: 1 }}>
                                <div style={{ marginBottom: '16px' }}>
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '12px',
                                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginBottom: '12px'
                                    }}>
                                        <Stethoscope style={{ width: '24px', height: '24px', color: 'white' }} />
                                    </div>
                                    <h3 style={{ color: theme.text, fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
                                        {service.name}
                                    </h3>
                                    {service.description && (
                                        <p style={{
                                            color: theme.textSecondary,
                                            fontSize: '14px',
                                            lineHeight: 1.6,
                                            marginBottom: '16px',
                                            display: '-webkit-box',
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden'
                                        }}>
                                            {service.description}
                                        </p>
                                    )}
                                </div>

                                <div style={{
                                    display: 'flex',
                                    gap: '12px',
                                    marginBottom: '16px',
                                    paddingTop: '16px',
                                    borderTop: `1px solid ${theme.cardBorder}`
                                }}>
                                    <div style={{
                                        flex: 1,
                                        padding: '12px',
                                        background: 'rgba(99, 102, 241, 0.1)',
                                        borderRadius: '10px',
                                        border: '1px solid rgba(99, 102, 241, 0.2)'
                                    }}>
                                        <p style={{ color: theme.textMuted, fontSize: '11px', marginBottom: '4px' }}>Duration</p>
                                        <p style={{ color: '#818cf8', fontSize: '16px', fontWeight: 700, margin: 0 }}>{service.duration}m</p>
                                    </div>
                                    <div style={{
                                        flex: 1,
                                        padding: '12px',
                                        background: 'rgba(34, 197, 94, 0.1)',
                                        borderRadius: '10px',
                                        border: '1px solid rgba(34, 197, 94, 0.2)'
                                    }}>
                                        <p style={{ color: theme.textMuted, fontSize: '11px', marginBottom: '4px' }}>Price</p>
                                        <p style={{ color: '#4ade80', fontSize: '16px', fontWeight: 700, margin: 0 }}>₹{service.price}</p>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <button
                                        onClick={() => openEditModal(service)}
                                        style={{
                                            padding: '10px',
                                            borderRadius: '10px',
                                            border: '1px solid rgba(99, 102, 241, 0.3)',
                                            background: 'rgba(99, 102, 241, 0.1)',
                                            color: '#818cf8',
                                            cursor: 'pointer',
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '6px'
                                        }}
                                    >
                                        <Edit style={{ width: '14px', height: '14px' }} />
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(service.id)}
                                        style={{
                                            padding: '10px',
                                            borderRadius: '10px',
                                            border: '1px solid rgba(239, 68, 68, 0.3)',
                                            background: 'rgba(239, 68, 68, 0.1)',
                                            color: '#ef4444',
                                            cursor: 'pointer',
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '6px'
                                        }}
                                    >
                                        <Trash2 style={{ width: '14px', height: '14px' }} />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add/Edit Modal */}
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
                            <h2 style={{ color: theme.text, fontSize: '20px', fontWeight: 700, margin: 0 }}>
                                {editingService ? 'Edit Service' : 'Add New Service'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                                <X style={{ width: '20px', height: '20px', color: theme.textMuted }} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Service Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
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
                                        placeholder="e.g., Speech Therapy"
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Description</label>
                                    <textarea
                                        rows={3}
                                        value={formData.description}
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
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
                                        placeholder="Brief description of the service"
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Duration (min)</label>
                                        <input
                                            type="number"
                                            required
                                            min="15"
                                            step="15"
                                            value={formData.duration}
                                            onChange={e => setFormData({ ...formData, duration: e.target.value })}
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
                                            placeholder="60"
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Price (₹)</label>
                                        <input
                                            type="number"
                                            required
                                            min="0"
                                            value={formData.price}
                                            onChange={e => setFormData({ ...formData, price: e.target.value })}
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
                                            placeholder="500"
                                        />
                                    </div>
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
                                    {editingService ? 'Update Service' : 'Add Service'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
