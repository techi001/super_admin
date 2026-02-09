/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, MapPin, X, GraduationCap, UserPlus, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme, getTheme } from '../context/ThemeContext';
import { API_ENDPOINTS } from '../config/apiConfig';

interface School {
    id: number;
    name: string;
    address: string;
    city: string;
    description: string;
    schoolNumber?: string;
}

export default function ManageSchools() {
    const [schools, setSchools] = useState<School[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAdminModalOpen, setIsAdminModalOpen] = useState<{ open: boolean, schoolId: number | null }>({ open: false, schoolId: null });
    const [formData, setFormData] = useState({ name: '', address: '', city: '', description: '', schoolNumber: '' });
    const [editingSchool, setEditingSchool] = useState<School | null>(null);
    const [loading, setLoading] = useState(true);
    const { token } = useAuth();
    const { isDark } = useTheme();
    const theme = getTheme(isDark);

    const fetchSchools = async () => {
        try {
            const response = await axios.get(API_ENDPOINTS.adminSchools, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSchools(response.data);
        } catch (error) {
            console.error('Error fetching schools', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSchools();
    }, []);

    const handleCreateOrUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingSchool) {
                await axios.put(API_ENDPOINTS.adminSchool(editingSchool.id.toString()), formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post(API_ENDPOINTS.createSchool, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            setIsModalOpen(false);
            setEditingSchool(null);
            fetchSchools();
            setFormData({ name: '', address: '', city: '', description: '', schoolNumber: '' });
        } catch (error) {
            console.error('Error saving school', error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this school?')) return;
        try {
            await axios.delete(API_ENDPOINTS.adminSchool(id.toString()), {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchSchools();
        } catch (error) {
            console.error('Error deleting school', error);
        }
    };

    const openEditModal = (school: School) => {
        setEditingSchool(school);
        setFormData({ name: school.name, address: school.address, city: school.city, description: school.description, schoolNumber: school.schoolNumber || '' });
        setIsModalOpen(true);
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
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <h1 style={{ fontSize: '28px', fontWeight: 700, color: theme.text, margin: 0 }}>Manage Schools</h1>
                    <p style={{ color: theme.textSecondary, marginTop: '8px' }}>{schools.length} total schools</p>
                </div>
                <button
                    onClick={() => {
                        setEditingSchool(null);
                        setFormData({ name: '', address: '', city: '', description: '', schoolNumber: '' });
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
                    Add School
                </button>
            </div>

            {/* Schools Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '24px'
            }}>
                {schools.map((school) => (
                    <div key={school.id} style={{
                        background: theme.card,
                        backdropFilter: 'blur(20px)',
                        border: `1px solid ${theme.cardBorder}`,
                        borderRadius: '20px',
                        overflow: 'hidden',
                        transition: 'all 0.3s ease'
                    }}>
                        {/* School Image Placeholder */}
                        <div style={{
                            height: '140px',
                            background: `linear-gradient(135deg, ${isDark ? '#1e293b' : '#e2e8f0'}, ${isDark ? '#334155' : '#cbd5e1'})`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderBottom: `1px solid ${theme.cardBorder}`
                        }}>
                            <GraduationCap style={{ width: '48px', height: '48px', color: theme.textMuted, opacity: 0.4 }} />
                        </div>

                        <div style={{ padding: '20px' }}>
                            <h3 style={{ color: theme.text, fontSize: '18px', fontWeight: 700, marginBottom: '12px' }}>
                                {school.name}
                            </h3>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '12px' }}>
                                <MapPin style={{ width: '14px', height: '14px', color: theme.textMuted, marginTop: '2px', flexShrink: 0 }} />
                                <p style={{ color: theme.textSecondary, fontSize: '13px', margin: 0, lineHeight: 1.5 }}>
                                    {school.address}, {school.city}
                                </p>
                            </div>
                            {school.schoolNumber && (
                                <p style={{ color: theme.textSecondary, fontSize: '13px', margin: '0 0 12px 0' }}>
                                    <span style={{ fontWeight: 600 }}>Phone:</span> {school.schoolNumber}
                                </p>
                            )}
                            <p style={{ color: theme.textSecondary, fontSize: '14px', lineHeight: 1.6, marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {school.description || "No description provided."}
                            </p>

                            {/* Actions */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', paddingTop: '16px', borderTop: `1px solid ${theme.cardBorder}` }}>
                                <button
                                    onClick={() => openEditModal(school)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '4px',
                                        padding: '8px',
                                        background: 'rgba(99, 102, 241, 0.1)',
                                        border: '1px solid rgba(99, 102, 241, 0.2)',
                                        borderRadius: '8px',
                                        color: '#818cf8',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Edit style={{ width: '14px', height: '14px' }} />
                                    Edit
                                </button>
                                <button
                                    onClick={() => setIsAdminModalOpen({ open: true, schoolId: school.id })}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '4px',
                                        padding: '8px',
                                        background: 'rgba(34, 197, 94, 0.1)',
                                        border: '1px solid rgba(34, 197, 94, 0.2)',
                                        borderRadius: '8px',
                                        color: '#4ade80',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    <UserPlus style={{ width: '14px', height: '14px' }} />
                                    Admin
                                </button>
                                <button
                                    onClick={() => handleDelete(school.id)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '4px',
                                        padding: '8px',
                                        background: 'rgba(239, 68, 68, 0.1)',
                                        border: '1px solid rgba(239, 68, 68, 0.2)',
                                        borderRadius: '8px',
                                        color: '#ef4444',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Trash2 style={{ width: '14px', height: '14px' }} />
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {schools.length === 0 && (
                    <div style={{
                        gridColumn: '1 / -1',
                        textAlign: 'center',
                        padding: '60px 20px',
                        color: theme.textMuted
                    }}>
                        No schools found. Add your first school to get started.
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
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
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                        maxHeight: '90vh',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <div style={{ padding: '24px', borderBottom: `1px solid ${theme.cardBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                            <h2 style={{ color: theme.text, fontSize: '20px', fontWeight: 700, margin: 0 }}>
                                {editingSchool ? 'Edit School' : 'Add New School'}
                            </h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                            >
                                <X style={{ width: '20px', height: '20px', color: theme.textMuted }} />
                            </button>

                        </div>
                        <div style={{ overflowY: 'auto', padding: '24px' }}>
                            <form onSubmit={handleCreateOrUpdate}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>School Name</label>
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
                                            placeholder="Enter school name"
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>City</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.city}
                                            onChange={e => setFormData({ ...formData, city: e.target.value })}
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
                                            placeholder="Enter city"
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Phone Number</label>
                                        <input
                                            type="text"
                                            value={formData.schoolNumber}
                                            onChange={e => setFormData({ ...formData, schoolNumber: e.target.value })}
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
                                            placeholder="Enter phone number"
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Address</label>
                                        <textarea
                                            required
                                            rows={2}
                                            value={formData.address}
                                            onChange={e => setFormData({ ...formData, address: e.target.value })}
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
                                            placeholder="Enter full address"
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
                                            placeholder="Enter school description (optional)"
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
                                        {editingSchool ? 'Update School' : 'Create School'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Admin Modal */}
            {isAdminModalOpen.open && (
                <AdminCreationModal
                    schoolId={isAdminModalOpen.schoolId!}
                    schoolNumber={schools.find(s => s.id === isAdminModalOpen.schoolId)?.schoolNumber}
                    onClose={() => setIsAdminModalOpen({ open: false, schoolId: null })}
                    token={token}
                    theme={theme}
                    isDark={isDark}
                />
            )}
        </div>
    );
}

function AdminCreationModal({ schoolId, schoolNumber, onClose, token, theme, isDark }: { schoolId: number, schoolNumber?: string, onClose: () => void, token: string | null, theme: any, isDark: boolean }) {
    const [formData, setFormData] = useState({ username: '', mobileNumber: '', password: '', email: '' });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation: School Admin mobile cannot match School Phone
        if (schoolNumber && formData.mobileNumber.trim() === schoolNumber.trim()) {
            alert('School Admin mobile number cannot be the same as the School Phone Number.');
            return;
        }

        try {
            await axios.post(API_ENDPOINTS.createSchoolAdmin, { ...formData, schoolId }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Admin Created Successfully!');
            onClose();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Error creating admin');
        }
    };

    return (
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
                    <h2 style={{ color: theme.text, fontSize: '20px', fontWeight: 700, margin: 0 }}>Add School Admin</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                        <X style={{ width: '20px', height: '20px', color: theme.textMuted }} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Username</label>
                            <input type="text" required value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })}
                                style={{ width: '100%', padding: '12px 14px', background: theme.input, border: `1px solid ${theme.inputBorder}`, borderRadius: '10px', color: theme.text, fontSize: '14px', outline: 'none' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Mobile Number</label>
                            <input type="text" required value={formData.mobileNumber} onChange={e => setFormData({ ...formData, mobileNumber: e.target.value })}
                                style={{ width: '100%', padding: '12px 14px', background: theme.input, border: `1px solid ${theme.inputBorder}`, borderRadius: '10px', color: theme.text, fontSize: '14px', outline: 'none' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Email</label>
                            <input type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                                style={{ width: '100%', padding: '12px 14px', background: theme.input, border: `1px solid ${theme.inputBorder}`, borderRadius: '10px', color: theme.text, fontSize: '14px', outline: 'none' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Temporary Password</label>
                            <input type="password" required value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })}
                                style={{ width: '100%', padding: '12px 14px', background: theme.input, border: `1px solid ${theme.inputBorder}`, borderRadius: '10px', color: theme.text, fontSize: '14px', outline: 'none' }} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                        <button type="button" onClick={onClose}
                            style={{ flex: 1, padding: '12px', background: theme.input, border: `1px solid ${theme.inputBorder}`, borderRadius: '10px', color: theme.text, fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
                            Cancel
                        </button>
                        <button type="submit"
                            style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', borderRadius: '10px', color: 'white', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
                            Create Admin
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
