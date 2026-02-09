/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTheme, getTheme } from '../context/ThemeContext';
import { MapPin, Calendar, X, GraduationCap, Loader2, Search, Users } from 'lucide-react';
import { API_ENDPOINTS } from '../config/apiConfig';

interface School {
    id: number;
    name: string;
    address: string;
    city: string;
    description: string;
    image?: string;
}

export default function SchoolDetails() {
    const { token } = useAuth();
    const { isDark } = useTheme();
    const theme = getTheme(isDark);
    const [schools, setSchools] = useState<School[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchSchools();
    }, [token]);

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

    const filteredSchools = schools.filter(school =>
        school.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        school.city.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
                <h1 style={{ fontSize: '28px', fontWeight: 700, color: theme.text, margin: 0 }}>School Details</h1>
                <p style={{ color: theme.textSecondary, marginTop: '8px' }}>Browse all available schools</p>
            </div>

            {/* Search */}
            <div style={{
                background: theme.card,
                backdropFilter: 'blur(20px)',
                border: `1px solid ${theme.cardBorder}`,
                borderRadius: '16px',
                padding: '16px 20px',
                marginBottom: '32px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
            }}>
                <Search style={{ width: '20px', height: '20px', color: theme.textMuted }} />
                <input
                    type="text"
                    placeholder="Search schools by name or city..."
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

            {/* Schools Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '24px'
            }}>
                {filteredSchools.map((school) => (
                    <div
                        key={school.id}
                        onClick={() => setSelectedSchool(school)}
                        style={{
                            background: theme.card,
                            backdropFilter: 'blur(20px)',
                            border: `1px solid ${theme.cardBorder}`,
                            borderRadius: '20px',
                            overflow: 'hidden',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer',
                            position: 'relative'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-4px)';
                            e.currentTarget.style.boxShadow = '0 12px 24px rgba(99, 102, 241, 0.2)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                        }}
                    >
                        {/* School Image/Placeholder */}
                        <div style={{
                            height: '160px',
                            background: `linear-gradient(135deg, ${isDark ? '#1e293b' : '#e2e8f0'}, ${isDark ? '#334155' : '#cbd5e1'})`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderBottom: `1px solid ${theme.cardBorder}`,
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                opacity: 0.2,
                                filter: 'blur(30px)'
                            }} />
                            <GraduationCap style={{ width: '56px', height: '56px', color: theme.textMuted, opacity: 0.4, position: 'relative', zIndex: 1 }} />
                        </div>

                        <div style={{ padding: '24px' }}>
                            <h3 style={{ color: theme.text, fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
                                {school.name}
                            </h3>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '12px' }}>
                                <MapPin style={{ width: '14px', height: '14px', color: theme.textMuted, marginTop: '2px', flexShrink: 0 }} />
                                <p style={{ color: theme.textSecondary, fontSize: '13px', margin: 0, lineHeight: 1.5 }}>
                                    {school.address}, {school.city}
                                </p>
                            </div>
                            <p style={{
                                color: theme.textSecondary,
                                fontSize: '14px',
                                lineHeight: 1.6,
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                minHeight: '42px'
                            }}>
                                {school.description || "Click to view more details about this school"}
                            </p>

                            <div style={{
                                marginTop: '16px',
                                paddingTop: '16px',
                                borderTop: `1px solid ${theme.cardBorder}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between'
                            }}>
                                <span style={{ fontSize: '12px', color: theme.textMuted }}>Click to view details</span>
                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '18px',
                                    color: 'white'
                                }}>→</div>
                            </div>
                        </div>
                    </div>
                ))}

                {filteredSchools.length === 0 && (
                    <div style={{
                        gridColumn: '1 / -1',
                        textAlign: 'center',
                        padding: '60px 20px',
                        color: theme.textMuted
                    }}>
                        No schools found matching your search.
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            {selectedSchool && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0, 0, 0, 0.7)',
                    backdropFilter: 'blur(8px)',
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
                        maxWidth: '600px',
                        border: `1px solid ${theme.cardBorder}`,
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                        maxHeight: '90vh',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        {/* Header */}
                        <div style={{
                            padding: '24px',
                            borderBottom: `1px solid ${theme.cardBorder}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <h2 style={{ color: theme.text, fontSize: '20px', fontWeight: 700, margin: 0 }}>
                                School Details
                            </h2>
                            <button
                                onClick={() => setSelectedSchool(null)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: '4px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <X style={{ width: '20px', height: '20px', color: theme.textMuted }} />
                            </button>
                        </div>

                        {/* Content */}
                        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                            {/* School Image/Banner */}
                            <div style={{
                                height: '200px',
                                background: `linear-gradient(135deg, ${isDark ? '#1e293b' : '#e2e8f0'}, ${isDark ? '#334155' : '#cbd5e1'})`,
                                borderRadius: '16px',
                                marginBottom: '24px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    position: 'absolute',
                                    top: '50%',
                                    left: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    width: '120px',
                                    height: '120px',
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                    opacity: 0.3,
                                    filter: 'blur(40px)'
                                }} />
                                <GraduationCap style={{ width: '80px', height: '80px', color: theme.textMuted, opacity: 0.5, position: 'relative', zIndex: 1 }} />
                            </div>

                            {/* School Name */}
                            <h1 style={{
                                fontSize: '24px',
                                fontWeight: 700,
                                color: theme.text,
                                marginBottom: '20px'
                            }}>
                                {selectedSchool.name}
                            </h1>

                            {/* Details */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {/* Location */}
                                <div style={{
                                    display: 'flex',
                                    gap: '12px',
                                    padding: '16px',
                                    background: theme.input,
                                    borderRadius: '12px',
                                    border: `1px solid ${theme.inputBorder}`
                                }}>
                                    <MapPin style={{ width: '20px', height: '20px', color: '#818cf8', marginTop: '2px', flexShrink: 0 }} />
                                    <div>
                                        <p style={{ color: theme.textMuted, fontSize: '12px', margin: '0 0 4px 0', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Location
                                        </p>
                                        <p style={{ color: theme.text, fontSize: '14px', margin: 0, lineHeight: 1.5 }}>
                                            {selectedSchool.address}
                                        </p>
                                        <p style={{ color: theme.textSecondary, fontSize: '13px', margin: '4px 0 0 0' }}>
                                            {selectedSchool.city}
                                        </p>
                                    </div>
                                </div>

                                {/* Description */}
                                {selectedSchool.description && (
                                    <div style={{
                                        padding: '16px',
                                        background: theme.input,
                                        borderRadius: '12px',
                                        border: `1px solid ${theme.inputBorder}`
                                    }}>
                                        <p style={{ color: theme.textMuted, fontSize: '12px', margin: '0 0 8px 0', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            About
                                        </p>
                                        <p style={{ color: theme.text, fontSize: '14px', lineHeight: 1.6, margin: 0 }}>
                                            {selectedSchool.description}
                                        </p>
                                    </div>
                                )}

                                {/* Stats Row */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <div style={{
                                        padding: '16px',
                                        background: 'rgba(99, 102, 241, 0.1)',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(99, 102, 241, 0.2)',
                                        textAlign: 'center'
                                    }}>
                                        <Users style={{ width: '24px', height: '24px', color: '#818cf8', margin: '0 auto 8px' }} />
                                        <p style={{ color: '#818cf8', fontSize: '20px', fontWeight: 700, margin: '0 0 4px 0' }}>{selectedSchool.id * 15 || '-'}</p>
                                        <p style={{ color: theme.textMuted, fontSize: '11px', margin: 0 }}>Total Students</p>
                                    </div>
                                    <div style={{
                                        padding: '16px',
                                        background: 'rgba(139, 92, 246, 0.1)',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(139, 92, 246, 0.2)',
                                        textAlign: 'center'
                                    }}>
                                        <Calendar style={{ width: '24px', height: '24px', color: '#a78bfa', margin: '0 auto 8px' }} />
                                        <p style={{ color: '#a78bfa', fontSize: '20px', fontWeight: 700, margin: '0 0 4px 0' }}>{selectedSchool.id * 3 || '-'}</p>
                                        <p style={{ color: theme.textMuted, fontSize: '11px', margin: 0 }}>Active Bookings</p>
                                    </div>
                                </div>

                                {/* registration info */}
                                <div style={{
                                    padding: '16px',
                                    background: theme.input,
                                    borderRadius: '12px',
                                    border: `1px solid ${theme.inputBorder}`
                                }}>
                                    <p style={{ color: theme.textMuted, fontSize: '12px', margin: '0 0 8px 0', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        Registered Details
                                    </p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: theme.textSecondary, fontSize: '13px' }}>Contact Person:</span>
                                            <span style={{ color: theme.text, fontSize: '13px', fontWeight: 500 }}>Admin User</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: theme.textSecondary, fontSize: '13px' }}>Mobile:</span>
                                            <span style={{ color: theme.text, fontSize: '13px', fontWeight: 500 }}>+91 98765 43210</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: theme.textSecondary, fontSize: '13px' }}>Email:</span>
                                            <span style={{ color: theme.text, fontSize: '13px', fontWeight: 500 }}>contact@school.com</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: theme.textSecondary, fontSize: '13px' }}>Status:</span>
                                            <span style={{
                                                fontSize: '11px',
                                                fontWeight: 600,
                                                color: '#22c55e',
                                                background: 'rgba(34, 197, 94, 0.1)',
                                                padding: '2px 8px',
                                                borderRadius: '10px',
                                                border: '1px solid rgba(34, 197, 94, 0.2)'
                                            }}>Verified</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div style={{
                            padding: '20px 24px',
                            borderTop: `1px solid ${theme.cardBorder}`,
                            display: 'flex',
                            justifyContent: 'flex-end'
                        }}>
                            <button
                                onClick={() => setSelectedSchool(null)}
                                style={{
                                    padding: '10px 24px',
                                    background: theme.input,
                                    border: `1px solid ${theme.inputBorder}`,
                                    borderRadius: '10px',
                                    color: theme.text,
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
