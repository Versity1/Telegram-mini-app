import { useState } from 'react';
import { Search, Package, MapPin, Clock, CheckCircle, XCircle, Truck, AlertCircle } from 'lucide-react';
import { trackingAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const statusConfig = {
    pending: { icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/20' },
    picked_up: { icon: Package, color: 'text-blue-500', bg: 'bg-blue-500/20' },
    in_transit: { icon: Truck, color: 'text-purple-500', bg: 'bg-purple-500/20' },
    out_for_delivery: { icon: MapPin, color: 'text-orange-500', bg: 'bg-orange-500/20' },
    delivered: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/20' },
    cancelled: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/20' },
    returned: { icon: AlertCircle, color: 'text-gray-500', bg: 'bg-gray-500/20' },
};

export default function TrackPackage() {
    const [trackingCode, setTrackingCode] = useState('');
    const [packageData, setPackageData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!trackingCode.trim()) return;

        setLoading(true);
        setError('');
        setPackageData(null);

        try {
            const response = await trackingAPI.trackPackage(trackingCode);
            setPackageData(response.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Package not found');
        } finally {
            setLoading(false);
        }
    };

    const StatusIcon = packageData ? statusConfig[packageData.status]?.icon || Package : Package;

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-2xl font-bold mb-2">Track Package</h1>
                <p className="text-[var(--text-secondary)]">Enter your tracking code to see status</p>
            </div>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="space-y-4">
                <div className="relative">
                    <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                    <input
                        type="text"
                        value={trackingCode}
                        onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
                        className="input-field pl-12"
                        placeholder="Enter tracking code (e.g., TRK-ABC12345)"
                    />
                </div>
                <button type="submit" className="w-full btn-primary" disabled={loading}>
                    {loading ? <LoadingSpinner size="sm" /> : 'Track Package'}
                </button>
            </form>

            {/* Error */}
            {error && (
                <div className="p-4 bg-[var(--danger)]/10 border border-[var(--danger)]/20 rounded-xl text-[var(--danger)] text-center">
                    {error}
                </div>
            )}

            {/* Results */}
            {packageData && (
                <div className="space-y-4">
                    {/* Status Card */}
                    <div className="card">
                        <div className="flex items-center gap-4 mb-4">
                            <div className={`w-14 h-14 rounded-xl ${statusConfig[packageData.status]?.bg} ${statusConfig[packageData.status]?.color} flex items-center justify-center`}>
                                <StatusIcon size={28} />
                            </div>
                            <div>
                                <p className="text-sm text-[var(--text-secondary)]">Tracking Code</p>
                                <p className="font-bold text-lg">{packageData.tracking_code}</p>
                            </div>
                        </div>

                        <div className="p-3 bg-[var(--bg-secondary)] rounded-xl">
                            <p className="text-sm text-[var(--text-secondary)]">Status</p>
                            <p className={`font-semibold capitalize ${statusConfig[packageData.status]?.color}`}>
                                {packageData.status.replace(/_/g, ' ')}
                            </p>
                        </div>
                    </div>

                    {/* Package Details */}
                    <div className="card">
                        <h2 className="font-semibold mb-4">Package Details</h2>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-[var(--text-secondary)]">Description</span>
                                <span className="font-medium">{packageData.description}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[var(--text-secondary)]">Sender</span>
                                <span className="font-medium">{packageData.sender_name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[var(--text-secondary)]">Receiver</span>
                                <span className="font-medium">{packageData.receiver_name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[var(--text-secondary)]">Destination</span>
                                <span className="font-medium text-right max-w-[60%]">{packageData.receiver_address}</span>
                            </div>
                            {packageData.estimated_delivery && (
                                <div className="flex justify-between">
                                    <span className="text-[var(--text-secondary)]">Est. Delivery</span>
                                    <span className="font-medium">{new Date(packageData.estimated_delivery).toLocaleDateString()}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Tracking Timeline */}
                    {packageData.tracking_updates?.length > 0 && (
                        <div className="card">
                            <h2 className="font-semibold mb-4">Tracking History</h2>
                            <div className="space-y-4">
                                {packageData.tracking_updates.map((update, index) => {
                                    const config = statusConfig[update.status] || statusConfig.pending;
                                    const Icon = config.icon;

                                    return (
                                        <div key={update.id} className="flex gap-3">
                                            <div className="flex flex-col items-center">
                                                <div className={`w-8 h-8 rounded-full ${config.bg} ${config.color} flex items-center justify-center`}>
                                                    <Icon size={16} />
                                                </div>
                                                {index < packageData.tracking_updates.length - 1 && (
                                                    <div className="w-0.5 h-full bg-[var(--border)] mt-2" />
                                                )}
                                            </div>
                                            <div className="flex-1 pb-4">
                                                <p className="font-medium capitalize">{update.status.replace(/_/g, ' ')}</p>
                                                {update.location && (
                                                    <p className="text-sm text-[var(--text-secondary)] flex items-center gap-1">
                                                        <MapPin size={12} /> {update.location}
                                                    </p>
                                                )}
                                                <p className="text-xs text-[var(--text-secondary)] mt-1">
                                                    {new Date(update.created_at).toLocaleString()}
                                                </p>
                                                {update.notes && (
                                                    <p className="text-sm text-[var(--text-secondary)] mt-1">{update.notes}</p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
