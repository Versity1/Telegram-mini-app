import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Star, Plus, Minus, Check, Store, ShoppingBag } from 'lucide-react';
import { vendorAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function VendorShop() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [vendors, setVendors] = useState([]);
    const [selectedVendor, setSelectedVendor] = useState(null);
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCheckout, setShowCheckout] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const [checkoutData, setCheckoutData] = useState({
        delivery_address: '',
        delivery_phone: '',
        notes: '',
    });

    useEffect(() => {
        loadVendors();
    }, []);

    const loadVendors = async () => {
        try {
            const response = await vendorAPI.getVendors();
            setVendors(response.data || []);
        } catch (err) {
            console.error('Error loading vendors:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadProducts = async (vendor) => {
        setSelectedVendor(vendor);
        setLoading(true);
        try {
            const response = await vendorAPI.getProducts(vendor.id);
            setProducts(response.data || []);
        } catch (err) {
            console.error('Error loading products:', err);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = (product) => {
        const existing = cart.find((item) => item.product.id === product.id);
        if (existing) {
            setCart(cart.map((item) =>
                item.product.id === product.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            ));
        } else {
            setCart([...cart, { product, quantity: 1 }]);
        }
    };

    const updateQuantity = (productId, delta) => {
        setCart(cart
            .map((item) =>
                item.product.id === productId
                    ? { ...item, quantity: Math.max(0, item.quantity + delta) }
                    : item
            )
            .filter((item) => item.quantity > 0)
        );
    };

    const cartTotal = cart.reduce((sum, item) => sum + item.product.current_price * item.quantity, 0);
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const handleCheckout = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }

        setLoading(true);
        try {
            await vendorAPI.createOrder({
                vendor_id: selectedVendor.id,
                ...checkoutData,
                items: cart.map((item) => ({
                    product_id: item.product.id,
                    quantity: item.quantity,
                })),
            });
            setOrderSuccess(true);
            setCart([]);
            setShowCheckout(false);
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to create order');
        } finally {
            setLoading(false);
        }
    };

    if (orderSuccess) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center animate-fadeIn">
                <div className="w-20 h-20 bg-[var(--success)]/20 rounded-full flex items-center justify-center mb-4">
                    <Check size={40} className="text-[var(--success)]" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Order Placed!</h2>
                <p className="text-[var(--text-secondary)] mb-6">Your order has been submitted successfully.</p>
                <button onClick={() => { setOrderSuccess(false); setSelectedVendor(null); }} className="btn-primary">
                    Continue Shopping
                </button>
            </div>
        );
    }

    if (loading && !selectedVendor) {
        return <LoadingSpinner size="lg" className="h-64" />;
    }

    // Checkout Modal
    if (showCheckout) {
        return (
            <div className="space-y-6 animate-fadeIn">
                <div className="flex items-center gap-2">
                    <button onClick={() => setShowCheckout(false)} className="text-[var(--accent)]">← Back</button>
                    <h1 className="text-2xl font-bold">Checkout</h1>
                </div>

                {/* Order Summary */}
                <div className="card">
                    <h2 className="font-semibold mb-4">Order Summary</h2>
                    {cart.map((item) => (
                        <div key={item.product.id} className="flex justify-between py-2 border-b border-[var(--border)] last:border-0">
                            <span>{item.product.name} × {item.quantity}</span>
                            <span className="font-medium">₦{(item.product.current_price * item.quantity).toLocaleString()}</span>
                        </div>
                    ))}
                    <div className="flex justify-between pt-3 font-bold">
                        <span>Total</span>
                        <span className="text-[var(--accent)]">₦{cartTotal.toLocaleString()}</span>
                    </div>
                </div>

                {/* Delivery Form */}
                <form onSubmit={handleCheckout} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">Delivery Address</label>
                        <textarea
                            value={checkoutData.delivery_address}
                            onChange={(e) => setCheckoutData({ ...checkoutData, delivery_address: e.target.value })}
                            className="input-field resize-none"
                            rows={2}
                            placeholder="Enter delivery address"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">Phone Number</label>
                        <input
                            type="tel"
                            value={checkoutData.delivery_phone}
                            onChange={(e) => setCheckoutData({ ...checkoutData, delivery_phone: e.target.value })}
                            className="input-field"
                            placeholder="Enter phone number"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">Notes (Optional)</label>
                        <textarea
                            value={checkoutData.notes}
                            onChange={(e) => setCheckoutData({ ...checkoutData, notes: e.target.value })}
                            className="input-field resize-none"
                            rows={2}
                            placeholder="Any special instructions"
                        />
                    </div>
                    <button type="submit" className="w-full btn-primary" disabled={loading}>
                        {loading ? <LoadingSpinner size="sm" /> : `Place Order (₦${cartTotal.toLocaleString()})`}
                    </button>
                </form>
            </div>
        );
    }

    // Products View
    if (selectedVendor) {
        return (
            <div className="space-y-6 animate-fadeIn">
                <div className="flex items-center gap-2">
                    <button onClick={() => { setSelectedVendor(null); setProducts([]); }} className="text-[var(--accent)]">← Back</button>
                    <h1 className="text-xl font-bold truncate">{selectedVendor.name}</h1>
                </div>

                {loading ? (
                    <LoadingSpinner size="lg" className="h-64" />
                ) : products.length === 0 ? (
                    <div className="text-center py-12 text-[var(--text-secondary)]">
                        <ShoppingBag size={48} className="mx-auto mb-4 opacity-50" />
                        <p>No products available</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3">
                        {products.map((product) => {
                            const inCart = cart.find((item) => item.product.id === product.id);
                            return (
                                <div key={product.id} className="card p-3">
                                    <div className="aspect-square bg-[var(--bg-secondary)] rounded-xl mb-3 flex items-center justify-center overflow-hidden">
                                        {product.image_url ? (
                                            <img
                                                src={product.image_url}
                                                alt={product.name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <ShoppingBag size={32} className="text-[var(--text-secondary)]" />
                                        )}
                                    </div>
                                    <h3 className="font-medium text-sm truncate">{product.name}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        {product.discount_price && (
                                            <span className="text-xs text-[var(--text-secondary)] line-through">₦{product.price}</span>
                                        )}
                                        <span className="font-semibold text-[var(--accent)]">₦{product.current_price}</span>
                                    </div>

                                    {inCart ? (
                                        <div className="flex items-center justify-between mt-3 bg-[var(--bg-secondary)] rounded-lg p-1">
                                            <button onClick={() => updateQuantity(product.id, -1)} className="p-2 rounded-lg hover:bg-[var(--border)]">
                                                <Minus size={16} />
                                            </button>
                                            <span className="font-medium">{inCart.quantity}</span>
                                            <button onClick={() => updateQuantity(product.id, 1)} className="p-2 rounded-lg hover:bg-[var(--border)]">
                                                <Plus size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <button onClick={() => addToCart(product)} className="w-full mt-3 py-2 text-sm bg-[var(--accent)] text-white rounded-lg">
                                            Add to Cart
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Cart Button */}
                {cartCount > 0 && (
                    <button
                        onClick={() => setShowCheckout(true)}
                        className="fixed bottom-20 left-4 right-4 max-w-lg mx-auto btn-primary flex items-center justify-between"
                    >
                        <span className="flex items-center gap-2">
                            <ShoppingCart size={20} />
                            {cartCount} items
                        </span>
                        <span>₦{cartTotal.toLocaleString()}</span>
                    </button>
                )}
            </div>
        );
    }

    // Vendors List
    return (
        <div className="space-y-6 animate-fadeIn">
            <div>
                <h1 className="text-2xl font-bold mb-2">Vendor Shop</h1>
                <p className="text-[var(--text-secondary)]">Shop from verified vendors</p>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input-field pl-12"
                    placeholder="Search vendors..."
                />
            </div>

            {/* Vendors Grid */}
            {vendors.length === 0 ? (
                <div className="text-center py-12 text-[var(--text-secondary)]">
                    <Store size={48} className="mx-auto mb-4 opacity-50" />
                    <p>No vendors available</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {vendors
                        .filter((v) => v.name.toLowerCase().includes(searchQuery.toLowerCase()))
                        .map((vendor) => (
                            <button
                                key={vendor.id}
                                onClick={() => loadProducts(vendor)}
                                className="card w-full text-left flex items-center gap-4 hover:border-[var(--accent)] border-2 border-transparent transition-colors"
                            >
                                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[var(--accent)] to-purple-500 flex items-center justify-center shrink-0">
                                    <Store size={28} className="text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold">{vendor.name}</h3>
                                    <p className="text-sm text-[var(--text-secondary)] truncate">{vendor.description}</p>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="flex items-center gap-1 text-sm">
                                            <Star size={14} className="text-yellow-500 fill-yellow-500" />
                                            {vendor.rating}
                                        </span>
                                        <span className="text-sm text-[var(--text-secondary)]">{vendor.total_orders} orders</span>
                                        {vendor.is_verified && (
                                            <span className="text-xs text-[var(--success)] flex items-center gap-1">
                                                <Check size={12} /> Verified
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </button>
                        ))}
                </div>
            )}
        </div>
    );
}
