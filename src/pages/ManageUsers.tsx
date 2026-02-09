/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTheme, getTheme } from '../context/ThemeContext';
import { UserPlus, Search, Trash2, Loader2, Users, Shield, GraduationCap, Edit, X, Eye, EyeOff } from 'lucide-react';
import { API_ENDPOINTS } from '../config/apiConfig';

interface User {
    id: number;
    username: string;
    email: string;
    mobileNumber: string;
    role: string;
    school?: { name: string };
}

export default function ManageUsers() {
    const { token } = useAuth();
    const { isDark } = useTheme();
    const theme = getTheme(isDark);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [editFormData, setEditFormData] = useState({
        username: '',
        email: '',
        mobileNumber: '',
        password: ''
    });

    useEffect(() => {
        fetchUsers();
    }, [token]);

    const fetchUsers = async () => {
        try {
            const response = await axios.get(API_ENDPOINTS.adminUsers, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteUser = async (id: number) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        try {
            await axios.delete(API_ENDPOINTS.adminUser(id.toString()), {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(users.filter(u => u.id !== id));
        } catch (error) {
            console.error('Error deleting user', error);
        }
    };

    const openEditModal = (user: User) => {
        setEditingUser(user);
        setEditFormData({
            username: user.username,
            email: user.email || '',
            mobileNumber: user.mobileNumber,
            password: ''
        });
    };

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const updateData: any = {
                username: editFormData.username,
                email: editFormData.email,
                mobileNumber: editFormData.mobileNumber
            };
            if (editFormData.password) {
                updateData.password = editFormData.password;
            }

            await axios.put(API_ENDPOINTS.adminUser(editingUser!.id.toString()), updateData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('User updated successfully!');
            setEditingUser(null);
            fetchUsers();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Error updating user');
        }
    };

    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.mobileNumber?.includes(searchTerm)
    );

    const getRoleIcon = (role: string) => {
        switch (role) {
            case 'super_admin': return <Shield style={{ width: '14px', height: '14px' }} />;
            case 'school_admin': return <GraduationCap style={{ width: '14px', height: '14px' }} />;
            default: return <Users style={{ width: '14px', height: '14px' }} />;
        }
    };

    const getRoleColor = (role: string) => {
        switch (role) {
            case 'super_admin': return { bg: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: 'rgba(239, 68, 68, 0.3)' };
            case 'school_admin': return { bg: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', border: 'rgba(99, 102, 241, 0.3)' };
            default: return { bg: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', border: 'rgba(34, 197, 94, 0.3)' };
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
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <h1 style={{ fontSize: '28px', fontWeight: 700, color: theme.text, margin: 0 }}>Manage Users</h1>
                    <p style={{ color: theme.textSecondary, marginTop: '8px' }}>{users.length} total users</p>
                </div>
                <Link
                    to="/admin/create-user"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '12px 20px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        borderRadius: '12px',
                        color: 'white',
                        textDecoration: 'none',
                        fontWeight: 600,
                        fontSize: '14px',
                        boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)'
                    }}
                >
                    <UserPlus style={{ width: '18px', height: '18px' }} />
                    Add User
                </Link>
            </div>

            {/* Search */}
            <div style={{
                background: theme.card,
                backdropFilter: 'blur(20px)',
                border: `1px solid ${theme.cardBorder}`,
                borderRadius: '16px',
                padding: '16px 20px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
            }}>
                <Search style={{ width: '20px', height: '20px', color: theme.textMuted }} />
                <input
                    type="text"
                    placeholder="Search by name, email, or phone..."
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

            {/* Users Table */}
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
                                <th style={{ padding: '16px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>User</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Contact</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Role</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>School</th>
                                <th style={{ padding: '16px 24px', textAlign: 'right', color: theme.textMuted, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((user) => {
                                const roleStyle = getRoleColor(user.role);
                                return (
                                    <tr key={user.id} style={{ borderBottom: `1px solid ${theme.cardBorder}` }}>
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{
                                                    width: '40px',
                                                    height: '40px',
                                                    borderRadius: '10px',
                                                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: 'white',
                                                    fontWeight: 700,
                                                    fontSize: '14px'
                                                }}>
                                                    {user.username.charAt(0).toUpperCase()}
                                                </div>
                                                <span style={{ color: theme.text, fontWeight: 600, fontSize: '14px' }}>{user.username}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ color: theme.text, fontSize: '14px' }}>{user.email || '-'}</div>
                                            <div style={{ color: theme.textMuted, fontSize: '13px' }}>{user.mobileNumber}</div>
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
                                                background: roleStyle.bg,
                                                color: roleStyle.color,
                                                border: `1px solid ${roleStyle.border}`,
                                                textTransform: 'capitalize'
                                            }}>
                                                {getRoleIcon(user.role)}
                                                {user.role.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px 24px', color: theme.textSecondary, fontSize: '14px' }}>
                                            {user.school?.name || '-'}
                                        </td>
                                        <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                <button
                                                    onClick={() => openEditModal(user)}
                                                    style={{
                                                        padding: '8px 12px',
                                                        borderRadius: '8px',
                                                        border: '1px solid rgba(99, 102, 241, 0.3)',
                                                        background: 'rgba(99, 102, 241, 0.1)',
                                                        color: '#818cf8',
                                                        cursor: 'pointer',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        fontSize: '13px',
                                                        fontWeight: 500
                                                    }}
                                                >
                                                    <Edit style={{ width: '14px', height: '14px' }} />
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => deleteUser(user.id)}
                                                    style={{
                                                        padding: '8px 12px',
                                                        borderRadius: '8px',
                                                        border: '1px solid rgba(239, 68, 68, 0.3)',
                                                        background: 'rgba(239, 68, 68, 0.1)',
                                                        color: '#ef4444',
                                                        cursor: 'pointer',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        fontSize: '13px',
                                                        fontWeight: 500
                                                    }}
                                                >
                                                    <Trash2 style={{ width: '14px', height: '14px' }} />
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td colSpan={5} style={{ padding: '48px 24px', textAlign: 'center', color: theme.textMuted }}>
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Edit User Modal */}
            {editingUser && (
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
                                Edit User
                            </h2>
                            <button
                                onClick={() => setEditingUser(null)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                            >
                                <X style={{ width: '20px', height: '20px', color: theme.textMuted }} />
                            </button>
                        </div>
                        <form onSubmit={handleEditSubmit} style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Username</label>
                                    <input
                                        type="text"
                                        required
                                        value={editFormData.username}
                                        onChange={e => setEditFormData({ ...editFormData, username: e.target.value })}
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
                                        placeholder="Enter username"
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Email</label>
                                    <input
                                        type="email"
                                        value={editFormData.email}
                                        onChange={e => setEditFormData({ ...editFormData, email: e.target.value })}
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
                                        placeholder="Enter email"
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>Mobile Number</label>
                                    <input
                                        type="text"
                                        required
                                        value={editFormData.mobileNumber}
                                        onChange={e => setEditFormData({ ...editFormData, mobileNumber: e.target.value })}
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
                                        placeholder="Enter mobile number"
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: theme.textSecondary, marginBottom: '8px' }}>
                                        New Password <span style={{ fontSize: '11px', opacity: 0.7 }}>(leave blank to keep current)</span>
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={editFormData.password}
                                            onChange={e => setEditFormData({ ...editFormData, password: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '12px 44px 12px 14px',
                                                background: theme.input,
                                                border: `1px solid ${theme.inputBorder}`,
                                                borderRadius: '10px',
                                                color: theme.text,
                                                fontSize: '14px',
                                                outline: 'none'
                                            }}
                                            placeholder="Enter new password (optional)"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{
                                                position: 'absolute',
                                                right: '14px',
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                padding: '4px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            {showPassword ?
                                                <EyeOff style={{ width: '18px', height: '18px', color: theme.textMuted }} /> :
                                                <Eye style={{ width: '18px', height: '18px', color: theme.textMuted }} />
                                            }
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                                <button
                                    type="button"
                                    onClick={() => setEditingUser(null)}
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
                                    Update User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
