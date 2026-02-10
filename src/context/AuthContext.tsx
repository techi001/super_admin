import { createContext, useContext, useState, type ReactNode } from 'react';

interface User {
    id: number;
    username: string;
    email: string;
    mobileNumber?: string;
    role: 'super_admin' | 'school_admin' | 'admin' | 'parent';
    schoolId?: number;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (token: string, user: User) => void;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem('admin_token'));
    const [user, setUser] = useState<User | null>(() => {
        const storedUser = localStorage.getItem('admin_user');
        return storedUser ? JSON.parse(storedUser) : null;
    });

    const login = (newToken: string, newUser: User) => {
        localStorage.setItem('admin_token', newToken);
        localStorage.setItem('admin_user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
    };

    const logout = () => {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
            {children}
        </AuthContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};
