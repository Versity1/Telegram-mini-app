import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, ShoppingBag, TrendingUp, ChevronRight, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logisticsAPI, vendorAPI, trackingAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({ bookings: 0, orders: 0, packages: 0 });
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, [user]);

    const loadDashboardData = async () => {
        if (!user) {
            setLoading(false);
            return;
        }

        try {
            const [bookingsRes, ordersRes, packagesRes] = await Promise.all([
                logisticsAPI.getBookings().catch(() => ({ data: [] })),
                vendorAPI.getOrders().catch(() => ({ data: [] })),
                trackingAPI.getMyPackages().catch(() => ({ data: [] })),
            ]);

            setStats({
                bookings: bookingsRes.data?.length || 0,
                orders: ordersRes.data?.length || 0,
                packages: packagesRes.data?.length || 0,
            });

            setRecentBookings(bookingsRes.data?.slice(0, 3) || []);
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const quickActions = [
        { icon: Package, label: 'Track Package', to: '/track', color: 'from-blue-500 to-cyan-500' },
        { icon: Truck, label: 'Hire Logistics', to: '/hire', color: 'from-purple-500 to-pink-500' },
        { icon: ShoppingBag, label: 'Vendor Shop', to: '/shop', color: 'from-orange-500 to-red-500' },
    ];

    if (loading) {
        return <LoadingSpinner size="lg" className="h-64" />;
    }

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Welcome Section */}
            <div className="bg-gradient-to-br from-[var(--accent)] to-blue-600 rounded-2xl p-6 text-white">
                <h1 className="text-2xl font-bold mb-2">
                    {user ? `Welcome, ${user.username}!` : 'Welcome to TrackLogistics'}
                </h1>
                <p className="opacity-90">
                    {user ? 'Manage your shipments and orders' : 'Track, hire, and shop - all in one place'}
                </p>

                {!user && (
                    <Link
                        to="/login"
                        className="inline-block mt-4 px-6 py-2 bg-white text-[var(--accent)] rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
                    >
                        Get Started
                    </Link>
                )}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-3">
                {quickActions.map(({ icon: Icon, label, to, color }) => (
                    <Link
                        key={to}
                        to={to}
                        className="card p-4 flex flex-col items-center text-center hover:scale-105 transition-transform"
                    >
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-2`}>
                            <Icon size={24} className="text-white" />
                        </div>
                        <span className="text-sm font-medium">{label}</span>
                    </Link>
                ))}
            </div>

            {/* Stats Section */}
            {user && (
                <div className="grid grid-cols-3 gap-3">
                    <div className="card text-center">
                        <p className="text-2xl font-bold text-[var(--accent)]">{stats.bookings}</p>
                        <p className="text-sm text-[var(--text-secondary)]">Bookings</p>
                    </div>
                    <div className="card text-center">
                        <p className="text-2xl font-bold text-[var(--success)]">{stats.packages}</p>
                        <p className="text-sm text-[var(--text-secondary)]">Packages</p>
                    </div>
                    <div className="card text-center">
                        <p className="text-2xl font-bold text-[var(--warning)]">{stats.orders}</p>
                        <p className="text-sm text-[var(--text-secondary)]">Orders</p>
                    </div>
                </div>
            )}

            {/* Recent Activity */}
            {user && recentBookings.length > 0 && (
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-lg">Recent Bookings</h2>
                        <Link to="/hire" className="text-[var(--accent)] text-sm flex items-center">
                            View All <ChevronRight size={16} />
                        </Link>
                    </div>

                    <div className="space-y-3">
                        {recentBookings.map((booking) => (
                            <div key={booking.id} className="flex items-center gap-3 p-3 bg-[var(--bg-secondary)] rounded-xl">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${booking.status === 'completed' ? 'bg-[var(--success)]/20 text-[var(--success)]' :
                                        booking.status === 'pending' ? 'bg-[var(--warning)]/20 text-[var(--warning)]' :
                                            'bg-[var(--accent)]/20 text-[var(--accent)]'
                                    }`}>
                                    <Truck size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">{booking.vehicle_type}</p>
                                    <p className="text-sm text-[var(--text-secondary)] flex items-center gap-1">
                                        <MapPin size={12} />
                                        <span className="truncate">{booking.pickup_address}</span>
                                    </p>
                                </div>
                                <span className={`px-2 py-1 text-xs rounded-full ${booking.status === 'completed' ? 'bg-[var(--success)]/20 text-[var(--success)]' :
                                        booking.status === 'pending' ? 'bg-[var(--warning)]/20 text-[var(--warning)]' :
                                            'bg-[var(--accent)]/20 text-[var(--accent)]'
                                    }`}>
                                    {booking.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Features Grid */}
            <div className="card">
                <h2 className="font-semibold text-lg mb-4">Our Services</h2>
                <div className="space-y-3">
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 text-blue-500 flex items-center justify-center shrink-0">
                            <Package size={20} />
                        </div>
                        <div>
                            <h3 className="font-medium">Real-time Tracking</h3>
                            <p className="text-sm text-[var(--text-secondary)]">Track your packages with live updates</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-purple-500/20 text-purple-500 flex items-center justify-center shrink-0">
                            <Truck size={20} />
                        </div>
                        <div>
                            <h3 className="font-medium">On-demand Logistics</h3>
                            <p className="text-sm text-[var(--text-secondary)]">Hire trucks and riders instantly</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-orange-500/20 text-orange-500 flex items-center justify-center shrink-0">
                            <TrendingUp size={20} />
                        </div>
                        <div>
                            <h3 className="font-medium">Vendor Marketplace</h3>
                            <p className="text-sm text-[var(--text-secondary)]">Shop from verified vendors with delivery</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
