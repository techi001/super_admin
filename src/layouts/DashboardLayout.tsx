import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme, getTheme } from '../context/ThemeContext';
import {
    LayoutDashboard, GraduationCap, Users, LogOut, Menu, X,
    Building2, Calendar, Stethoscope, DollarSign, BarChart3,
    Sun, Moon
} from 'lucide-react';
import logoImage from '../assets/icon.png';

export default function DashboardLayout() {
    const { user, logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const theme = getTheme(isDark);
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        ...(user?.role === 'school_admin' ? [
            { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
            { icon: Building2, label: 'My School', path: '/admin/my-school' },
            { icon: Calendar, label: 'Schedule', path: '/admin/schedule' },
            { icon: Stethoscope, label: 'Services', path: '/admin/services' },
            { icon: DollarSign, label: 'Revenue', path: '/admin/revenue' },
        ] : []),
        ...(user?.role === 'super_admin' ? [
            { icon: LayoutDashboard, label: 'Overview', path: '/admin' },
            { icon: GraduationCap, label: 'Manage Schools', path: '/admin/schools' },
            { icon: Users, label: 'Manage Users', path: '/admin/users' },
            { icon: Calendar, label: 'Bookings', path: '/admin/bookings-master' },
            { icon: BarChart3, label: 'Analytics', path: '/admin/analytics' },
            // School Admin Pages (merged for super admin)
            { icon: Building2, label: 'School Details', path: '/admin/my-school' },
            { icon: Calendar, label: 'School Schedule', path: '/admin/schedule' },
            { icon: Stethoscope, label: 'School Services', path: '/admin/services' },
            { icon: DollarSign, label: 'School Revenue', path: '/admin/revenue' },
        ] : [])
    ];

    return (
        <div style={{
            display: 'flex',
            height: '100vh',
            overflow: 'hidden',
            fontFamily: "'Inter', sans-serif",
            background: theme.bg
        }}>
            {/* Sidebar */}
            <aside style={{
                width: isSidebarOpen ? '280px' : '0',
                minWidth: isSidebarOpen ? '280px' : '0',
                background: isDark ? '#0f172a' : '#ffffff',
                borderRight: `1px solid ${theme.cardBorder}`,
                display: 'flex',
                flexDirection: 'column',
                transition: 'all 0.3s ease',
                overflow: 'hidden',
                boxShadow: isDark ? 'none' : '4px 0 20px rgba(0,0,0,0.05)'
            }}>
                {/* Logo Section */}
                <div style={{
                    height: '80px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 24px',
                    borderBottom: `1px solid ${theme.cardBorder}`
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={logoImage} alt="Logo" style={{ width: '40px', height: '40px', borderRadius: '10px' }} />
                        <span style={{
                            fontSize: '18px',
                            fontWeight: 700,
                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}>Special Nest</span>
                    </div>
                    <button
                        onClick={() => setIsSidebarOpen(false)}
                        className="lg:hidden"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}
                    >
                        <X style={{ width: '20px', height: '20px', color: theme.textMuted }} />
                    </button>
                </div>

                {/* Theme Toggle at Top */}
                <div style={{ padding: '16px 16px 8px 16px' }}>
                    <button
                        onClick={toggleTheme}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            padding: '10px',
                            borderRadius: '12px',
                            border: `1px solid ${theme.cardBorder}`,
                            background: theme.card,
                            color: theme.textSecondary,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            fontSize: '13px',
                            fontWeight: 500
                        }}
                    >
                        {isDark ? <Sun style={{ width: '16px', height: '16px' }} /> : <Moon style={{ width: '16px', height: '16px' }} />}
                        {isDark ? 'Light Mode' : 'Dark Mode'}
                    </button>
                </div>

                {/* Navigation */}
                <nav style={{ flex: 1, padding: '16px 16px', overflowY: 'auto' }}>
                    <div style={{ marginBottom: '8px', padding: '0 12px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: theme.textMuted, textTransform: 'uppercase', letterSpacing: '1px' }}>
                            Menu
                        </span>
                    </div>
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '14px 16px',
                                    marginBottom: '4px',
                                    borderRadius: '12px',
                                    textDecoration: 'none',
                                    transition: 'all 0.2s ease',
                                    background: isActive
                                        ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                                        : 'transparent',
                                    color: isActive ? '#ffffff' : theme.textSecondary,
                                    boxShadow: isActive ? '0 4px 15px rgba(99, 102, 241, 0.3)' : 'none'
                                }}
                            >
                                <item.icon style={{ width: '20px', height: '20px' }} />
                                <span style={{ fontSize: '14px', fontWeight: 500 }}>{item.label}</span>
                            </Link>
                        );
                    })}

                    {/* Divider */}
                    <div style={{ height: '1px', background: theme.cardBorder, margin: '12px 0' }} />

                    {/* Account Menu Item */}
                    <Link
                        to="/admin/account"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '14px 16px',
                            marginBottom: '4px',
                            borderRadius: '12px',
                            textDecoration: 'none',
                            transition: 'all 0.2s ease',
                            background: location.pathname === '/admin/account'
                                ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                                : 'transparent',
                            color: location.pathname === '/admin/account' ? '#ffffff' : theme.textSecondary,
                            boxShadow: location.pathname === '/admin/account' ? '0 4px 15px rgba(99, 102, 241, 0.3)' : 'none'
                        }}
                    >
                        <div style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '6px',
                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '10px'
                        }}>
                            {user?.username?.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '14px', fontWeight: 500 }}>{user?.username}</div>
                            <div style={{ fontSize: '11px', opacity: 0.7 }}>{user?.role?.replace('_', ' ')}</div>
                        </div>
                    </Link>

                    {/* Logout Menu Item */}
                    <button
                        onClick={handleLogout}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '14px 16px',
                            borderRadius: '12px',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            background: 'rgba(239, 68, 68, 0.1)',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: 500,
                            textAlign: 'left'
                        }}
                    >
                        <LogOut style={{ width: '20px', height: '20px' }} />
                        Sign Out
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* Mobile Header */}
                <header
                    className="lg:hidden"
                    style={{
                        height: '64px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0 20px',
                        background: theme.card,
                        borderBottom: `1px solid ${theme.cardBorder}`,
                        backdropFilter: 'blur(20px)'
                    }}
                >
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}
                    >
                        <Menu style={{ width: '24px', height: '24px', color: theme.text }} />
                    </button>
                    <span style={{ fontWeight: 600, color: theme.text }}>Dashboard</span>
                    <button
                        onClick={toggleTheme}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}
                    >
                        {isDark ? <Sun style={{ width: '20px', height: '20px', color: theme.text }} /> : <Moon style={{ width: '20px', height: '20px', color: theme.text }} />}
                    </button>
                </header>

                <main style={{
                    flex: 1,
                    overflow: 'auto',
                    padding: '32px 40px',
                    background: theme.bg
                }}>
                    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
