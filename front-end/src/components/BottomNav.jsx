import { NavLink } from 'react-router-dom';
import { Home, Package, Truck, ShoppingBag, AlertTriangle } from 'lucide-react';

const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/track', icon: Package, label: 'Track' },
    { to: '/hire', icon: Truck, label: 'Hire' },
    { to: '/shop', icon: ShoppingBag, label: 'Shop' },
    { to: '/report', icon: AlertTriangle, label: 'Report' },
];

export default function BottomNav() {
    return (
        <nav className="bottom-nav z-50">
            <div className="flex justify-around items-center max-w-lg mx-auto">
                {navItems.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `flex flex-col items-center py-2 px-4 transition-colors ${isActive
                                ? 'text-[var(--accent)]'
                                : 'text-[var(--text-secondary)] hover:text-[var(--accent)]'
                            }`
                        }
                    >
                        <Icon size={24} strokeWidth={1.5} />
                        <span className="text-xs mt-1 font-medium">{label}</span>
                    </NavLink>
                ))}
            </div>
        </nav>
    );
}
