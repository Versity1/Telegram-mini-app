import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, Monitor, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function TopNav() {
    const [isOpen, setIsOpen] = useState(false);
    const { user, logout } = useAuth();
    const { theme, setThemeMode } = useTheme();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
        setIsOpen(false);
    };

    const themeIcons = {
        light: Sun,
        dark: Moon,
        system: Monitor,
    };
    const ThemeIcon = themeIcons[theme];

    return (
        <>
            {/* Top Header */}
            <header className="sticky top-0 z-40 bg-[var(--bg-card)] border-b border-[var(--border)]">
                <div className="flex items-center justify-between px-4 py-3">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-[var(--accent)] to-blue-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-sm">TL</span>
                        </div>
                        <span className="font-semibold text-lg">TrackLogistics</span>
                    </Link>

                    <button
                        onClick={() => setIsOpen(true)}
                        className="p-2 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                    >
                        <Menu size={24} />
                    </button>
                </div>
            </header>

            {/* Offcanvas Menu */}
            {isOpen && (
                <div className="fixed inset-0 z-50">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Sidebar */}
                    <div className="absolute right-0 top-0 h-full w-72 bg-[var(--bg-card)] shadow-2xl animate-slideUp">
                        <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
                            <h2 className="font-semibold text-lg">Menu</h2>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-2 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-4">
                            {/* User Section */}
                            {user ? (
                                <div className="mb-6 p-4 bg-[var(--bg-secondary)] rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-gradient-to-br from-[var(--accent)] to-purple-500 rounded-full flex items-center justify-center">
                                            <User size={24} className="text-white" />
                                        </div>
                                        <div>
                                            <p className="font-medium">{user.username}</p>
                                            <p className="text-sm text-[var(--text-secondary)]">{user.email || 'No email'}</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <Link
                                    to="/login"
                                    onClick={() => setIsOpen(false)}
                                    className="block w-full btn-primary text-center mb-6"
                                >
                                    Login / Register
                                </Link>
                            )}

                            {/* Theme Switcher */}
                            <div className="mb-6">
                                <p className="text-sm text-[var(--text-secondary)] mb-2">Theme</p>
                                <div className="flex gap-2">
                                    {(['light', 'dark', 'system']).map((t) => {
                                        const Icon = themeIcons[t];
                                        return (
                                            <button
                                                key={t}
                                                onClick={() => setThemeMode(t)}
                                                className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${theme === t
                                                        ? 'bg-[var(--accent)] text-white'
                                                        : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--border)]'
                                                    }`}
                                            >
                                                <Icon size={18} />
                                                <span className="text-sm capitalize">{t}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Menu Links */}
                            <nav className="space-y-2">
                                <Link
                                    to="/"
                                    onClick={() => setIsOpen(false)}
                                    className="block py-3 px-4 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    to="/track"
                                    onClick={() => setIsOpen(false)}
                                    className="block py-3 px-4 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                                >
                                    Track Package
                                </Link>
                                <Link
                                    to="/hire"
                                    onClick={() => setIsOpen(false)}
                                    className="block py-3 px-4 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                                >
                                    Hire Logistics
                                </Link>
                                <Link
                                    to="/shop"
                                    onClick={() => setIsOpen(false)}
                                    className="block py-3 px-4 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                                >
                                    Vendor Shop
                                </Link>
                                <Link
                                    to="/report"
                                    onClick={() => setIsOpen(false)}
                                    className="block py-3 px-4 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                                >
                                    Report Issue
                                </Link>
                            </nav>

                            {/* Logout */}
                            {user && (
                                <button
                                    onClick={handleLogout}
                                    className="mt-6 w-full py-3 px-4 rounded-lg bg-[var(--danger)]/10 text-[var(--danger)] flex items-center justify-center gap-2 hover:bg-[var(--danger)]/20 transition-colors"
                                >
                                    <LogOut size={18} />
                                    Logout
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
