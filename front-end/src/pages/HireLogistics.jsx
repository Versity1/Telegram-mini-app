import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, Car, Bike, Package, MapPin, Scale, Calendar, ChevronDown, CheckCircle } from 'lucide-react';
import { logisticsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const vehicleTypes = [
    { type: 'motorcycle', icon: Bike, label: 'Motorcycle', desc: 'Small packages', price: '₦500+' },
    { type: 'car', icon: Car, label: 'Car', desc: 'Medium items', price: '₦1,000+' },
    { type: 'van', icon: Truck, label: 'Van', desc: 'Large items', price: '₦2,000+' },
    { type: 'truck', icon: Truck, label: 'Truck', desc: 'Heavy loads', price: '₦5,000+' },
];

export default function HireLogistics() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [selectedType, setSelectedType] = useState(null);
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [bookings, setBookings] = useState([]);
    const [showBookings, setShowBookings] = useState(false);

    const [formData, setFormData] = useState({
        pickup_address: '',
        dropoff_address: '',
        package_description: '',
        estimated_weight: '',
        notes: '',
    });

    useEffect(() => {
        if (user) {
            loadBookings();
        }
    }, [user]);

    const loadBookings = async () => {
        try {
            const response = await logisticsAPI.getBookings();
            setBookings(response.data || []);
        } catch (err) {
            console.error('Error loading bookings:', err);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await logisticsAPI.createBooking({
                vehicle_type: selectedType,
                ...formData,
                estimated_weight: parseFloat(formData.estimated_weight),
            });
            setSuccess(true);
            loadBookings();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create booking');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center animate-fadeIn">
                <div className="w-20 h-20 bg-[var(--success)]/20 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle size={40} className="text-[var(--success)]" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Booking Created!</h2>
                <p className="text-[var(--text-secondary)] mb-6">Your logistics request has been submitted. A driver will be assigned shortly.</p>
                <button onClick={() => { setSuccess(false); setStep(1); setSelectedType(null); }} className="btn-primary">
                    Create Another Booking
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold mb-2">Hire Logistics</h1>
                <p className="text-[var(--text-secondary)]">Book a truck or rider for your delivery</p>
            </div>

            {/* Progress Steps */}
            <div className="flex items-center gap-2">
                {[1, 2].map((s) => (
                    <div key={s} className="flex items-center flex-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${step >= s ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                            }`}>
                            {s}
                        </div>
                        {s < 2 && <div className={`flex-1 h-1 mx-2 rounded ${step > s ? 'bg-[var(--accent)]' : 'bg-[var(--bg-secondary)]'}`} />}
                    </div>
                ))}
            </div>

            {/* Step 1: Select Vehicle */}
            {step === 1 && (
                <div className="space-y-4">
                    <h2 className="font-semibold">Select Vehicle Type</h2>
                    <div className="grid grid-cols-2 gap-3">
                        {vehicleTypes.map(({ type, icon: Icon, label, desc, price }) => (
                            <button
                                key={type}
                                onClick={() => { setSelectedType(type); setStep(2); }}
                                className={`card p-4 text-left border-2 transition-all ${selectedType === type ? 'border-[var(--accent)]' : 'border-transparent hover:border-[var(--border)]'
                                    }`}
                            >
                                <div className="w-12 h-12 rounded-xl bg-[var(--accent)]/20 text-[var(--accent)] flex items-center justify-center mb-3">
                                    <Icon size={24} />
                                </div>
                                <h3 className="font-medium">{label}</h3>
                                <p className="text-sm text-[var(--text-secondary)]">{desc}</p>
                                <p className="text-sm font-semibold text-[var(--accent)] mt-2">{price}</p>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Step 2: Booking Details */}
            {step === 2 && (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <button type="button" onClick={() => setStep(1)} className="text-[var(--accent)] text-sm">
                        ← Change vehicle type
                    </button>

                    {error && (
                        <div className="p-3 bg-[var(--danger)]/10 border border-[var(--danger)]/20 rounded-xl text-[var(--danger)] text-sm">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            <MapPin size={16} className="inline mr-1" /> Pickup Address
                        </label>
                        <textarea
                            name="pickup_address"
                            value={formData.pickup_address}
                            onChange={handleChange}
                            className="input-field resize-none"
                            rows={2}
                            placeholder="Enter pickup location"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            <MapPin size={16} className="inline mr-1" /> Dropoff Address
                        </label>
                        <textarea
                            name="dropoff_address"
                            value={formData.dropoff_address}
                            onChange={handleChange}
                            className="input-field resize-none"
                            rows={2}
                            placeholder="Enter delivery location"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            <Package size={16} className="inline mr-1" /> Package Description
                        </label>
                        <textarea
                            name="package_description"
                            value={formData.package_description}
                            onChange={handleChange}
                            className="input-field resize-none"
                            rows={2}
                            placeholder="Describe your package"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            <Scale size={16} className="inline mr-1" /> Estimated Weight (kg)
                        </label>
                        <input
                            type="number"
                            name="estimated_weight"
                            value={formData.estimated_weight}
                            onChange={handleChange}
                            className="input-field"
                            placeholder="Enter weight in kg"
                            min="0.1"
                            step="0.1"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Additional Notes (Optional)</label>
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            className="input-field resize-none"
                            rows={2}
                            placeholder="Any special instructions"
                        />
                    </div>

                    <button type="submit" className="w-full btn-primary" disabled={loading}>
                        {loading ? <LoadingSpinner size="sm" /> : 'Create Booking'}
                    </button>
                </form>
            )}

            {/* My Bookings */}
            {user && bookings.length > 0 && (
                <div className="card">
                    <button
                        onClick={() => setShowBookings(!showBookings)}
                        className="flex items-center justify-between w-full"
                    >
                        <h2 className="font-semibold">My Bookings ({bookings.length})</h2>
                        <ChevronDown size={20} className={`transform transition-transform ${showBookings ? 'rotate-180' : ''}`} />
                    </button>

                    {showBookings && (
                        <div className="mt-4 space-y-3">
                            {bookings.slice(0, 5).map((booking) => (
                                <div key={booking.id} className="p-3 bg-[var(--bg-secondary)] rounded-xl">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="font-medium capitalize">{booking.vehicle_type}</span>
                                        <span className={`px-2 py-1 text-xs rounded-full ${booking.status === 'completed' ? 'bg-[var(--success)]/20 text-[var(--success)]' :
                                                booking.status === 'pending' ? 'bg-[var(--warning)]/20 text-[var(--warning)]' :
                                                    'bg-[var(--accent)]/20 text-[var(--accent)]'
                                            }`}>
                                            {booking.status}
                                        </span>
                                    </div>
                                    <p className="text-sm text-[var(--text-secondary)] truncate">{booking.pickup_address}</p>
                                    {booking.estimated_price && (
                                        <p className="text-sm font-semibold mt-1">₦{booking.estimated_price.toLocaleString()}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
