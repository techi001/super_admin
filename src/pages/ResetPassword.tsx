import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Lock, Loader2, KeyRound, ShieldCheck } from 'lucide-react';
import logoImage from '../assets/icon.png';
import { API_ENDPOINTS } from '../config/apiConfig';

export default function ResetPassword() {
    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { token, logout } = useAuth(); // Use token from context
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (passwords.newPassword !== passwords.confirmPassword) {
            setError("New passwords don't match");
            return;
        }

        if (passwords.newPassword.length < 6) {
            setError("New password must be at least 6 characters");
            return;
        }

        setIsLoading(true);

        try {
            await axios.post(API_ENDPOINTS.changePassword, {
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword
            }, {
                headers: { Authorization: `Bearer ${token}` } // Use token from context
            });

            setSuccess('Password reset successfully! Redirecting to login...');
            setTimeout(() => {
                logout();
                navigate('/login');
            }, 2000);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to reset password');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
                width: '100vw',
                maxWidth: '100vw',
                overflow: 'hidden',
                background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
                padding: '24px'
            }}
        >
            {/* Background Effects */}
            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                <div style={{
                    position: 'absolute',
                    top: '20%',
                    left: '30%',
                    width: '300px',
                    height: '300px',
                    background: 'rgba(99, 102, 241, 0.2)',
                    borderRadius: '50%',
                    filter: 'blur(120px)'
                }} />
                <div style={{
                    position: 'absolute',
                    bottom: '20%',
                    right: '30%',
                    width: '250px',
                    height: '250px',
                    background: 'rgba(139, 92, 246, 0.2)',
                    borderRadius: '50%',
                    filter: 'blur(100px)'
                }} />
            </div>

            <div style={{ width: '100%', maxWidth: '420px', position: 'relative', zIndex: 10 }}>
                {/* Glassmorphism Card */}
                <div style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '24px',
                    padding: '40px 32px',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)'
                }}>
                    {/* Logo */}
                    <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                        <img
                            src={logoImage}
                            alt="Special Nest Logo"
                            style={{
                                width: '72px',
                                height: '72px',
                                borderRadius: '16px',
                                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
                                margin: '0 auto 16px',
                                objectFit: 'cover'
                            }}
                        />
                        <h1 style={{ color: 'white', fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>
                            Set New Password
                        </h1>
                        <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0, lineHeight: 1.5 }}>
                            For security, please update your password before continuing.
                        </p>
                    </div>

                    {/* Info Box */}
                    <div style={{
                        marginBottom: '24px',
                        padding: '16px',
                        borderRadius: '12px',
                        background: 'rgba(99, 102, 241, 0.1)',
                        border: '1px solid rgba(99, 102, 241, 0.2)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px'
                    }}>
                        <ShieldCheck style={{ width: '20px', height: '20px', color: '#818cf8', flexShrink: 0, marginTop: '2px' }} />
                        <p style={{ color: '#a5b4fc', fontSize: '13px', margin: 0, lineHeight: 1.5 }}>
                            This is a one-time security step. Your new password should be at least 6 characters long.
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div style={{
                            marginBottom: '20px',
                            padding: '12px 16px',
                            borderRadius: '12px',
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.2)'
                        }}>
                            <p style={{ color: '#f87171', fontSize: '13px', margin: 0 }}>{error}</p>
                        </div>
                    )}

                    {/* Success Message */}
                    {success && (
                        <div style={{
                            marginBottom: '20px',
                            padding: '12px 16px',
                            borderRadius: '12px',
                            background: 'rgba(34, 197, 94, 0.1)',
                            border: '1px solid rgba(34, 197, 94, 0.2)'
                        }}>
                            <p style={{ color: '#4ade80', fontSize: '13px', margin: 0 }}>{success}</p>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {/* Current Password */}
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
                                Temporary Password
                            </label>
                            <div style={{ position: 'relative' }}>
                                <KeyRound style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '18px', height: '18px', color: '#64748b' }} />
                                <input
                                    type="password"
                                    required
                                    value={passwords.currentPassword}
                                    onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                                    placeholder="Enter temporary password"
                                    style={{
                                        width: '100%',
                                        paddingLeft: '44px',
                                        paddingRight: '14px',
                                        paddingTop: '14px',
                                        paddingBottom: '14px',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px',
                                        color: 'white',
                                        fontSize: '14px',
                                        outline: 'none'
                                    }}
                                />
                            </div>
                        </div>

                        {/* New Password */}
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
                                New Password
                            </label>
                            <div style={{ position: 'relative' }}>
                                <Lock style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '18px', height: '18px', color: '#64748b' }} />
                                <input
                                    type="password"
                                    required
                                    value={passwords.newPassword}
                                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                                    placeholder="Enter new password"
                                    style={{
                                        width: '100%',
                                        paddingLeft: '44px',
                                        paddingRight: '14px',
                                        paddingTop: '14px',
                                        paddingBottom: '14px',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px',
                                        color: 'white',
                                        fontSize: '14px',
                                        outline: 'none'
                                    }}
                                />
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
                                Confirm New Password
                            </label>
                            <div style={{ position: 'relative' }}>
                                <Lock style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '18px', height: '18px', color: '#64748b' }} />
                                <input
                                    type="password"
                                    required
                                    value={passwords.confirmPassword}
                                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                                    placeholder="Confirm new password"
                                    style={{
                                        width: '100%',
                                        paddingLeft: '44px',
                                        paddingRight: '14px',
                                        paddingTop: '14px',
                                        paddingBottom: '14px',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px',
                                        color: 'white',
                                        fontSize: '14px',
                                        outline: 'none'
                                    }}
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            style={{
                                width: '100%',
                                padding: '16px',
                                background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7)',
                                border: 'none',
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '15px',
                                fontWeight: 600,
                                cursor: isLoading ? 'not-allowed' : 'pointer',
                                opacity: isLoading ? 0.7 : 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                marginTop: '8px'
                            }}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 style={{ width: '18px', height: '18px', animation: 'spin 1s linear infinite' }} />
                                    Updating Password...
                                </>
                            ) : (
                                'Update Password & Continue'
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                        <p style={{ color: '#64748b', fontSize: '11px', margin: 0 }}>
                            &copy; {new Date().getFullYear()} Special Nest. All rights reserved.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
