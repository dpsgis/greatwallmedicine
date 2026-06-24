import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  HeartPulse, 
  FileCheck, 
  Sparkles, 
  CheckCircle,
  Clock,
  Search,
  Receipt,
  ArrowRight,
  AlertCircle,
  XCircle,
  RefreshCw
} from 'lucide-react';
import { BasketItem, CustomerInfo, Order } from '../types';

interface OrderSectionProps {
  basket: BasketItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearBasket: () => void;
  onOrderPlaced?: () => void;
}

export default function OrderSection({
  basket,
  onUpdateQuantity,
  onRemoveItem,
  onClearBasket,
  onOrderPlaced
}: OrderSectionProps) {
  // Form details State
  const [formData, setFormData] = useState<CustomerInfo>({
    name: '',
    email: '',
    phone: '',
    address: '',
    notes: ''
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof CustomerInfo, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  // Tab & Order Tracking States
  const [activeTab, setActiveTab] = useState<'checkout' | 'track'>('checkout');
  const [trackIdInput, setTrackIdInput] = useState('');
  const [trackPhoneInput, setTrackPhoneInput] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [pastOrderIds, setPastOrderIds] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load past placed orders from localStorage when tab changes
  useEffect(() => {
    try {
      const past = JSON.parse(localStorage.getItem('gw_past_orders') || '[]');
      setPastOrderIds(past);
    } catch (e) {
      console.error('Error fetching past orders from localStorage:', e);
    }
  }, [activeTab]);

  const handleQueryOrder = (idToQuery: string, phoneToQuery: string) => {
    if (!idToQuery.trim()) {
      setTrackError('Please enter a Receipt ID.');
      return;
    }
    if (!phoneToQuery.trim()) {
      setTrackError('Please enter the registered Phone Number for security verification.');
      return;
    }
    setTrackLoading(true);
    setTrackError('');
    setTrackedOrder(null);

    fetch(`/api/orders/${idToQuery.trim()}`)
      .then(res => {
        if (!res.ok) {
          throw new Error('No matched order receipt found.');
        }
        return res.json();
      })
      .then(data => {
        // Match phone numbers securely by cleaning non-digits
        const cleanedQueryPhone = phoneToQuery.replace(/\D/g, '');
        const cleanedOrderPhone = data.customerInfo.phone.replace(/\D/g, '');

        if (!cleanedQueryPhone || cleanedQueryPhone !== cleanedOrderPhone) {
          throw new Error('Security Verification Failed: The provided phone number does not match this order history.');
        }

        setTrackedOrder(data);
        // Save to past orders list
        try {
          const past = JSON.parse(localStorage.getItem('gw_past_orders') || '[]');
          if (!past.includes(data.id)) {
            const updated = [...past, data.id];
            localStorage.setItem('gw_past_orders', JSON.stringify(updated));
            setPastOrderIds(updated);
          }
        } catch (e) {}
      })
      .catch(err => {
        if (err.message && err.message.includes('Security Verification Failed')) {
          setTrackError(err.message);
        } else {
          setTrackError('Receipt code not found. Please double check the ID format (e.g., GW-2026-XXXXXX).');
        }
      })
      .finally(() => {
        setTrackLoading(false);
      });
  };

  const triggerOrderSync = (orderId: string) => {
    fetch(`/api/orders/${orderId}`)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        if (placedOrder && placedOrder.id === orderId) {
          // If status of newly placed order or cancel reason changed, sync it
          if (placedOrder.status !== data.status || placedOrder.cancelReason !== data.cancelReason) {
            setPlacedOrder(data);
          }
        }
        if (trackedOrder && trackedOrder.id === orderId) {
          if (trackedOrder.status !== data.status || trackedOrder.cancelReason !== data.cancelReason) {
            setTrackedOrder(data);
          }
        }
      })
      .catch(() => {});
  };

  const handleManualSync = (orderId: string) => {
    setIsSyncing(true);
    fetch(`/api/orders/${orderId}`)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        if (placedOrder && placedOrder.id === orderId) {
          setPlacedOrder(data);
        }
        if (trackedOrder && trackedOrder.id === orderId) {
          setTrackedOrder(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        setTimeout(() => setIsSyncing(false), 600);
      });
  };

  // Periodic polling to sync live status of pending orders automatically (every 6 seconds)
  useEffect(() => {
    const ordersToSync: string[] = [];
    if (placedOrder && placedOrder.status === 'pending') {
      ordersToSync.push(placedOrder.id);
    }
    if (trackedOrder && trackedOrder.status === 'pending') {
      ordersToSync.push(trackedOrder.id);
    }

    if (ordersToSync.length === 0) return;

    const interval = setInterval(() => {
      ordersToSync.forEach(id => {
        triggerOrderSync(id);
      });
    }, 6000);

    return () => clearInterval(interval);
  }, [placedOrder?.status, trackedOrder?.status, placedOrder?.id, trackedOrder?.id]);

  // Financial Calculations
  const itemsCount = basket.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = basket.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const tax = Math.round(subtotal * 0.05); // 5% Traditional Sales Tax
  const shipping = subtotal > 40000 ? 0 : (subtotal === 0 ? 0 : 3000); // Free shipping over 40,000 Ks
  const total = subtotal + tax + shipping;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error
    if (formErrors[name as keyof CustomerInfo]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();

    // Field Verifications
    const errors: Partial<Record<keyof CustomerInfo, string>> = {};
    if (!formData.name.trim()) errors.name = 'Please provide your full name.';
    if (!formData.email.trim() || !formData.email.includes('@')) {
      errors.email = 'Please provide a valid email address.';
    }
    if (!formData.phone.trim() || formData.phone.length < 5) {
      errors.phone = 'Please provide a valid phone number.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      // Scroll to the first error
      const firstErrorEl = document.getElementById(`field-${Object.keys(errors)[0]}`);
      firstErrorEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (basket.length === 0) {
      alert('Your basket is currently empty! Please select any traditional medicine first.');
      return;
    }

    setIsSubmitting(true);

    const generatedId = `GW-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const orderData = {
      id: generatedId,
      items: [...basket],
      customerInfo: { ...formData },
      subtotal,
      tax,
      shipping,
      total,
      timestamp: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      status: 'pending'
    };

    fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to save order to database');
        return res.json();
      })
      .then(data => {
        setPlacedOrder(data.order);
        onClearBasket();
        setFormData({
          name: '',
          email: '',
          phone: '',
          address: '',
          notes: ''
        });
        
        // Save to past orders list
        try {
          const past = JSON.parse(localStorage.getItem('gw_past_orders') || '[]');
          if (!past.includes(data.order.id)) {
            localStorage.setItem('gw_past_orders', JSON.stringify([...past, data.order.id]));
          }
        } catch (e) {
          console.error(e);
        }

        if (onOrderPlaced) {
          onOrderPlaced();
        }
      })
      .catch(err => {
        console.error('Order submission failed:', err);
        // Fallback local persistence if server is loading/not ready
        setPlacedOrder(orderData);
        onClearBasket();

        // Save to past orders list
        try {
          const past = JSON.parse(localStorage.getItem('gw_past_orders') || '[]');
          if (!past.includes(orderData.id)) {
            localStorage.setItem('gw_past_orders', JSON.stringify([...past, orderData.id]));
          }
        } catch (e) {
          console.error(e);
        }
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handleCancelOrder = (orderId: string) => {
    if (!confirm('Are you absolutely certain you wish to cancel this traditional medicine order proposal?')) return;
    setIsCancelling(true);
    fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: 'cancelled' })
    })
      .then(async res => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || 'Failed to cancel order');
        }
        return res.json();
      })
      .then(() => {
        setPlacedOrder(prev => prev ? { ...prev, status: 'cancelled' } : null);
        triggerOrderSync(orderId);
      })
      .catch(err => {
        console.error('Cancellation failed:', err);
        alert(err.message || 'Dispensary portal was unable to record cancellation. Please call our coordinators.');
        triggerOrderSync(orderId);
      })
      .finally(() => {
        setIsCancelling(false);
      });
  };

  return (
    <section id="order" className="py-20 lg:py-28 bg-stone-100/50 relative overflow-hidden">
      
      {/* Background Graphic overlay */}
      <div className="absolute right-[-100px] bottom-[-100px] w-[400px] h-[400px] opacity-5 pointer-events-none select-none">
        <span className="font-display font-black text-[250px] leading-none text-brand-red">長</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="font-mono text-xs text-brand-red font-bold uppercase tracking-widest block">
            Integrated Pharmacy Ordering Desk
          </span>
          <h2 className="font-display text-4xl font-bold text-stone-900 tracking-wide">
            Your Traditional Wellness Order
          </h2>
          <div className="h-0.5 bg-brand-gold w-16 mx-auto" />
          <p className="font-sans text-[14px] text-stone-600 max-w-xl mx-auto">
            Review your therapeutic product selections, adjust your medicine counts, and provide your details to request final dispatch.
          </p>
        </div>

        {/* VIEW SELECTOR TABS */}
        <div className="flex justify-center mb-10 select-none">
          <div className="bg-stone-200/60 p-1 rounded-lg inline-flex items-center gap-1 border border-stone-300/40 shadow-inner">
            <button
              id="tab-checkout-order-proposal"
              onClick={() => {
                setActiveTab('checkout');
              }}
              className={`px-5 py-2.5 rounded-md text-xs font-sans uppercase font-bold tracking-wider transition-all cursor-pointer ${
                activeTab === 'checkout'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              ✉ Place New Proposal
            </button>
            <button
              id="tab-track-order-proposal"
              onClick={() => {
                setActiveTab('track');
                setPlacedOrder(null);
              }}
              className={`px-5 py-2.5 rounded-md text-xs font-sans uppercase font-bold tracking-wider transition-all cursor-pointer ${
                activeTab === 'track'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              🔍 Track & View Past Orders
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'track' ? (
            <motion.div
              key="track-active"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-3xl mx-auto space-y-8"
            >
              {/* Query bar card */}
              <div className="bg-white border border-stone-200/60 rounded-xl p-6 sm:p-8 shadow-md">
                <div className="space-y-4 text-left">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600">
                      <Receipt className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm uppercase tracking-wider text-stone-900 font-bold">
                        Dispensary Receipt Tracker
                      </h3>
                      <p className="font-sans text-[11px] text-stone-500">
                        Check live status, review dosage allocations, or cancel pending requests from the Great Wall lab.
                      </p>
                    </div>
                  </div>

                  <p className="font-sans text-[11px] text-stone-550 bg-stone-50 p-2.5 rounded border border-stone-200">
                     <b>🔐 Security Requirement:</b> To view order documents and medical allocations, you must provide both the 14-character <b>Receipt ID</b> and your registered <b>Phone Number</b>.
                  </p>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleQueryOrder(trackIdInput, trackPhoneInput);
                    }}
                    className="flex flex-col md:flex-row gap-3 pt-2 animate-fadeIn"
                  >
                    <div className="relative flex-1">
                      <input
                        type="text"
                        placeholder="Receipt ID (e.g. GW-2026-6284)"
                        value={trackIdInput}
                        onChange={(e) => setTrackIdInput(e.target.value)}
                        className="w-full px-4 py-3 bg-stone-10 border border-stone-300 rounded font-mono text-sm tracking-widest text-stone-800 placeholder-stone-400 focus:outline-none focus:border-brand-gold focus:ring-1 focus:ring-brand-gold bg-[#fefefe]"
                        required
                      />
                    </div>
                    <div className="relative flex-1">
                      <input
                        type="tel"
                        placeholder="Registered Phone No."
                        value={trackPhoneInput}
                        onChange={(e) => setTrackPhoneInput(e.target.value)}
                        className="w-full px-4 py-3 bg-stone-15 border border-stone-300 rounded font-sans text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:border-brand-gold focus:ring-1 focus:ring-brand-gold bg-[#fefefe]"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={trackLoading}
                      className="bg-brand-red hover:bg-[#850E18] text-white px-6 py-3 rounded text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 shadow-sm transition-all duration-300 cursor-pointer disabled:bg-stone-300 whitespace-nowrap"
                    >
                      {trackLoading ? 'Searching...' : (
                        <>
                          <Search className="w-4 h-4" />
                          Locate Record
                        </>
                      )}
                    </button>
                  </form>

                  {trackError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded flex items-center gap-2.5 text-xs text-red-650 font-sans">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                      <span>{trackError}</span>
                    </div>
                  )}

                  {/* Past Orders History Selector Helper */}
                  {pastOrderIds.length > 0 && (
                    <div className="pt-4 border-t border-stone-100 space-y-2">
                      <span className="text-[10px] uppercase font-black tracking-wider text-stone-400 block font-sans">
                        Quick Load Local History:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {pastOrderIds.map((id) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              setTrackIdInput(id);
                              if (trackPhoneInput.trim()) {
                                handleQueryOrder(id, trackPhoneInput);
                              } else {
                                setTrackError('Please enter your registered Phone Number above, then click this button to quick-load ' + id + ' safely.');
                              }
                            }}
                            className={`px-3 py-1.5 rounded font-mono text-xs border transition-all cursor-pointer ${
                              trackedOrder?.id === id
                                ? 'bg-brand-red border-brand-red text-white'
                                : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-605 text-stone-600'
                            }`}
                          >
                            {id}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Status details segment if order is retrieved */}
              {trackedOrder && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-[#FDFBF7] p-6 sm:p-8 rounded-xl shadow-lg border border-brand-gold/30 relative overflow-hidden text-stone-800 text-left"
                >
                  <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-brand-gold/45" />
                  <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-brand-gold/45" />
                  <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-brand-gold/45" />
                  <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-brand-gold/45" />

                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200/70">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-mono text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded ${
                            trackedOrder.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                            trackedOrder.status === 'confirmed' ? 'bg-sky-100 text-sky-800' :
                            trackedOrder.status === 'cancelled' ? 'bg-stone-100 text-stone-500 line-through' :
                            'bg-amber-100 text-amber-800 animate-pulse'
                          }`}>
                            {trackedOrder.status || 'Pending Review'}
                          </span>
                          <button
                            type="button"
                            disabled={isSyncing}
                            onClick={() => handleManualSync(trackedOrder.id)}
                            className="px-2 py-0.5 rounded bg-stone-100 hover:bg-stone-200 text-[9px] uppercase tracking-wider font-bold text-stone-600 transition-colors cursor-pointer select-none flex items-center gap-1 border border-stone-200"
                          >
                            <RefreshCw className={`w-2 h-2 ${isSyncing ? 'animate-spin' : ''}`} />
                            {isSyncing ? 'Syncing...' : 'Sync'}
                          </button>
                        </div>
                        <h4 className="font-display text-lg font-black tracking-wide text-stone-900">
                          RECEIPT: {trackedOrder.id}
                        </h4>
                        <p className="font-sans text-[11px] text-stone-500">
                          Placed on: <span className="font-semibold text-stone-700">{trackedOrder.timestamp}</span>
                        </p>
                        {trackedOrder.status === 'cancelled' && (
                          <div className="bg-red-50 border border-red-200/50 px-3.5 py-2.5 rounded-lg text-left flex items-center gap-2.5 max-w-md shadow-sm mt-2">
                            <AlertCircle className="w-4 h-4 text-red-600 animate-pulse shrink-0" />
                            <div className="space-y-0.5">
                              <span className="text-[10px] font-bold text-red-850 uppercase tracking-wide block leading-none">Order Status: Cancelled</span>
                              <p className="text-[11.5px] text-red-950 font-bold leading-normal">
                                {trackedOrder.cancelReason || 'Administrative cancellation: Incomplete or invalid user information.'}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Visual Status Stepper */}
                      <div className="flex items-center gap-1 bg-stone-50 p-2 rounded border border-stone-200/50">
                        <div className="flex items-center gap-1.5 text-[11px] font-sans">
                          <span className={`w-2 h-2 rounded-full ${
                            trackedOrder.status === 'cancelled' ? 'bg-stone-300' : 'bg-brand-red'
                          }`} />
                          <span className={`${trackedOrder.status === 'cancelled' ? 'text-stone-400 line-through' : 'font-semibold text-stone-700'}`}>Submitted</span>
                        </div>
                        <ArrowRight className="w-3 h-3 text-stone-400 mx-1" />
                        <div className="flex items-center gap-1.5 text-[11px] font-sans">
                          <span className={`w-2 h-2 rounded-full ${
                            trackedOrder.status === 'confirmed' || trackedOrder.status === 'completed'
                              ? 'bg-sky-500' 
                              : 'bg-stone-200'
                          }`} />
                          <span className={`${
                            trackedOrder.status === 'confirmed' || trackedOrder.status === 'completed'
                              ? 'font-semibold text-stone-700' 
                              : 'text-stone-400'
                          }`}>Confirmed</span>
                        </div>
                        <ArrowRight className="w-3 h-3 text-stone-400 mx-1" />
                        <div className="flex items-center gap-1.5 text-[11px] font-sans">
                          <span className={`w-2 h-2 rounded-full ${
                            trackedOrder.status === 'completed' ? 'bg-emerald-600' : 'bg-stone-200'
                          }`} />
                          <span className={`${trackedOrder.status === 'completed' ? 'font-semibold text-stone-700' : 'text-stone-400'}`}>Dispensed</span>
                        </div>
                      </div>
                    </div>

                    {/* Customer overview */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans text-stone-605 bg-stone-50 p-4 rounded-lg border border-stone-200/40 text-left">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-black tracking-wider text-stone-400 block font-semibold">Deliver To</span>
                        <p className="font-bold text-stone-850 text-stone-800">{trackedOrder.customerInfo.name}</p>
                        <p className="text-stone-605 flex items-center gap-1"><MapPin className="w-3 h-3 text-stone-400 shrink-0" /> {trackedOrder.customerInfo.address || 'Standard Delivery'}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-black tracking-wider text-stone-400 block font-semibold">Contact Information</span>
                        <p className="font-semibold text-stone-850 text-stone-800 flex items-center gap-1"><Phone className="w-3 h-3 text-stone-400 shrink-0" /> {trackedOrder.customerInfo.phone}</p>
                        <p className="text-stone-550 flex items-center gap-1"><Mail className="w-3 h-3 text-stone-400 shrink-0" /> {trackedOrder.customerInfo.email}</p>
                      </div>
                    </div>

                    {/* Items table list */}
                    <div className="text-left space-y-2.5">
                      <span className="text-[10px] uppercase font-black tracking-wider text-stone-40 block font-sans font-semibold text-stone-400">
                        Prescribed Traditional Components
                      </span>
                      <div className="bg-white rounded border border-stone-200 overflow-hidden divide-y divide-stone-100">
                        {trackedOrder.items.map((line, idx) => (
                          <div key={idx} className="p-3 flex justify-between items-center text-xs font-sans">
                            <div>
                              <p className="font-bold text-stone-850 text-stone-800">{line.product.name}</p>
                              <p className="text-[10px] text-stone-500 font-mono">SKU: {line.product.sku} | qty: {line.quantity}</p>
                            </div>
                            <span className="font-mono text-stone-700 font-semibold">{(line.product.price * line.quantity).toLocaleString()} Ks</span>
                          </div>
                        ))}
                        <div className="p-3 bg-stone-50/50 space-y-1 text-xs text-stone-600 font-sans">
                          <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span className="font-mono">{trackedOrder.subtotal.toLocaleString()} Ks</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Dispensing Tax (5%)</span>
                            <span className="font-mono">{trackedOrder.tax.toLocaleString()} Ks</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Shipping</span>
                            <span className="font-mono">{trackedOrder.shipping === 0 ? 'FREE' : `${trackedOrder.shipping.toLocaleString()} Ks`}</span>
                          </div>
                          <div className="flex justify-between pt-1.5 border-t border-stone-200 text-stone-900 font-bold font-mono text-sm">
                            <span>Invoice Total</span>
                            <span className="text-brand-red">{trackedOrder.total.toLocaleString()} Ks</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Cancel button directly in tracking for pending state */}
                    {trackedOrder.status === 'pending' && (
                      <div className="p-4 border border-brand-red/15 bg-brand-red/5 rounded text-center space-y-2 select-none">
                        <p className="text-[11px] text-stone-650 leading-relaxed text-stone-600">
                          💡 This proposal is currently in pending review. You may cancel it if you need to make changes or withdraw your request.
                        </p>
                        <button
                          type="button"
                          disabled={isCancelling}
                          onClick={() => {
                            if (!confirm('Are you absolutely certain you wish to cancel this traditional medicine order proposal?')) return;
                            setIsCancelling(true);
                            fetch(`/api/orders/${trackedOrder.id}/status`, {
                              method: 'PATCH',
                              headers: {
                                'Content-Type': 'application/json'
                              },
                              body: JSON.stringify({ status: 'cancelled' })
                            })
                              .then(res => {
                                if (!res.ok) throw new Error('Failed to cancel order');
                                return res.json();
                              })
                              .then(() => {
                                setTrackedOrder(prev => prev ? { ...prev, status: 'cancelled' } : null);
                              })
                              .catch(err => {
                                console.error('Cancellation failed:', err);
                                alert('Could not cancel. Please try again.');
                              })
                              .finally(() => {
                                setIsCancelling(false);
                              });
                          }}
                          className="bg-brand-red hover:bg-[#850E18] text-white text-[11px] uppercase tracking-wider font-bold px-3 py-1.5 rounded transition-all cursor-pointer disabled:bg-stone-300"
                        >
                          {isCancelling ? 'Processing...' : 'Cancel This Order Request'}
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ) : !placedOrder ? (
            
            /* ACTIVE CHECKOUT GRID */
            <motion.div
              key="checkout-active"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              
              {/* LEFT PANE: BASKET SUMMARY (Columns 5) */}
              <div className="lg:col-span-5 bg-white border border-stone-200/60 rounded-lg p-5 sm:p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center pb-4 border-b border-stone-100 mb-4">
                    <h3 className="font-display text-sm uppercase tracking-wider text-stone-900 font-bold flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-brand-red" />
                      Shopping Basket ({itemsCount})
                    </h3>
                    
                    {basket.length > 0 && (
                      <button
                        onClick={onClearBasket}
                        className="text-[11px] font-sans text-stone-400 hover:text-brand-red transition-colors flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        Empty
                      </button>
                    )}
                  </div>

                  {basket.length === 0 ? (
                    /* EMPTY BASKET PLOT */
                    <div className="text-center py-12 px-4 space-y-4">
                      <div className="bg-stone-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-stone-400 border border-stone-200/50">
                        <ShoppingBag className="w-6 h-6 stroke-[1.5]" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-sans text-sm font-semibold text-stone-800">Your basket is currently empty</p>
                        <p className="font-sans text-xs text-stone-400">Select premium remedies above to build your order proposal.</p>
                      </div>
                      <button
                        onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
                        className="font-sans text-xs font-bold text-brand-red uppercase tracking-wider hover:underline block mx-auto"
                      >
                        View Product Catalog &rarr;
                      </button>
                    </div>
                  ) : (
                    /* BASKET PRODUCT LINES */
                    <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                      {basket.map((item) => (
                        <div
                          key={item.product.id}
                          className="flex items-center gap-3 pb-3 border-b border-stone-100 last:border-none last:pb-0"
                        >
                          {/* Image thumbnail */}
                          <div className="w-14 h-14 rounded overflow-hidden border border-stone-200/80 bg-stone-50 shrink-0">
                            <img
                              src={item.product.imgUrl}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>

                          {/* Detail titles */}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-display text-xs font-bold text-stone-950 truncate mb-0.5">
                              {item.product.name}
                            </h4>
                            <div className="flex justify-between items-center text-[11px] text-stone-500 font-mono font-semibold">
                              <span>{item.product.price.toLocaleString()} Ks</span>
                              <span className="text-stone-400">Total: {(item.product.price * item.quantity).toLocaleString()} Ks</span>
                            </div>
                          </div>

                          {/* Control count triggers */}
                          <div className="flex items-center space-x-2 shrink-0 bg-stone-50 border border-stone-200 p-1 rounded">
                            <button
                              onClick={() => {
                                if (item.quantity === 1) {
                                  onRemoveItem(item.product.id);
                                } else {
                                  onUpdateQuantity(item.product.id, -1);
                                }
                              }}
                              className="p-1 hover:text-brand-red hover:bg-white rounded transition-colors"
                              aria-label="Decrease"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono text-xs font-semibold px-1 text-stone-900 min-w-[14px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, 1)}
                              className="p-1 hover:text-brand-green hover:bg-white rounded transition-colors"
                              aria-label="Increase"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Quick bin button */}
                          <button
                            onClick={() => onRemoveItem(item.product.id)}
                            className="p-1 text-stone-400 hover:text-brand-red rounded transition-colors shrink-0"
                            aria-label="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* BASKET FINANCIAL SUMMARY */}
                {basket.length > 0 && (
                  <div className="pt-5 border-t border-stone-200 mt-6 space-y-2.5">
                    <div className="flex justify-between items-center text-xs text-stone-600">
                      <span>Subtotal</span>
                      <span className="font-mono">{subtotal.toLocaleString()} Ks</span>
                    </div>
                    
                    <div className="flex justify-between items-center text-xs text-stone-600">
                      <span className="flex items-center gap-1">
                        Sales Tax <span className="text-[10px] bg-stone-100 text-stone-400 px-1 py-0.5 font-mono rounded">5%</span>
                      </span>
                      <span className="font-mono">{tax.toLocaleString()} Ks</span>
                    </div>

                    <div className="flex justify-between items-center text-xs text-stone-600">
                      <span>Delivery Surcharge</span>
                      <span className="font-mono font-bold">
                        {shipping === 0 ? (
                          <span className="text-brand-green font-semibold">Free Delivery</span>
                        ) : (
                          `${shipping.toLocaleString()} Ks`
                        )}
                      </span>
                    </div>

                    {shipping > 0 && (
                      <p className="text-[10px] text-brand-gold-dark font-sans leading-tight font-semibold">
                        💡 Add {(40000 - subtotal).toLocaleString()} Ks more for <b>Free Delivery</b>!
                      </p>
                    )}

                    <div className="pt-3 border-t border-stone-100 flex justify-between items-baseline">
                      <span className="font-display text-sm font-bold text-stone-900">Total Calculation</span>
                      <span className="font-mono text-lg font-bold text-brand-red">{total.toLocaleString()} Ks</span>
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT PANE: CUSTOMER INFO FORM (Columns 7) */}
              <div className="lg:col-span-7 bg-white border border-stone-200/60 rounded-lg p-5 sm:p-8 shadow-sm relative">
                
                {/* Vintage style corners */}
                <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-brand-gold rounded-bl-sm" />
                <div className="absolute top-0 left-0 w-2.5 h-2.5 bg-brand-gold rounded-br-sm" />
                
                <h3 className="font-display text-base font-bold text-stone-900 mb-6 flex items-center gap-2">
                  <FileCheck className="w-4.5 h-4.5 text-brand-gold" />
                  Practitioner Delivery & Contact Form
                </h3>

                <form onSubmit={handlePlaceOrder} className="space-y-5">
                  
                  {/* Grid Name / Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Full Name */}
                    <div id="field-name" className="space-y-1.5">
                      <label className="block text-xs uppercase tracking-wider font-semibold text-stone-700 font-sans flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-brand-red" />
                        Full Name <span className="text-brand-red">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="John Doe"
                        disabled={isSubmitting}
                        className={`w-full px-3.5 py-2.5 text-sm rounded bg-stone-50 border transition-all duration-300 ${
                          formErrors.name 
                            ? 'border-brand-red bg-brand-red/5 focus:ring-1 focus:ring-brand-red' 
                            : 'border-stone-200 focus:border-brand-gold focus:bg-white focus:ring-1 focus:ring-brand-gold'
                        }`}
                      />
                      {formErrors.name && (
                        <p className="text-[10px] text-brand-red font-semibold">{formErrors.name}</p>
                      )}
                    </div>

                    {/* Phone Number */}
                    <div id="field-phone" className="space-y-1.5">
                      <label className="block text-xs uppercase tracking-wider font-semibold text-stone-700 font-sans flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-brand-red" />
                        Phone Number <span className="text-brand-red">*</span>
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+95 9..."
                        disabled={isSubmitting}
                        className={`w-full px-3.5 py-2.5 text-sm rounded bg-stone-50 border transition-all duration-300 ${
                          formErrors.phone 
                            ? 'border-brand-red bg-brand-red/5 focus:ring-1 focus:ring-brand-red' 
                            : 'border-stone-200 focus:border-brand-gold focus:bg-white focus:ring-1 focus:ring-brand-gold'
                        }`}
                      />
                      {formErrors.phone && (
                        <p className="text-[10px] text-brand-red font-semibold">{formErrors.phone}</p>
                      )}
                    </div>

                  </div>

                  {/* Email */}
                  <div id="field-email" className="space-y-1.5">
                    <label className="block text-xs uppercase tracking-wider font-semibold text-stone-700 font-sans flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-brand-red" />
                      Email Address <span className="text-brand-red">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="you@example.com"
                      disabled={isSubmitting}
                      className={`w-full px-3.5 py-2.5 text-sm rounded bg-stone-50 border transition-all duration-300 ${
                        formErrors.email 
                          ? 'border-brand-red bg-brand-red/5 focus:ring-1 focus:ring-brand-red' 
                          : 'border-stone-200 focus:border-brand-gold focus:bg-white focus:ring-1 focus:ring-brand-gold'
                      }`}
                    />
                    {formErrors.email && (
                      <p className="text-[10px] text-brand-red font-semibold">{formErrors.email}</p>
                    )}
                  </div>

                  {/* Physical Address */}
                  <div className="space-y-1.5">
                    <label className="block text-xs uppercase tracking-wider font-semibold text-stone-700 font-sans flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-brand-red" />
                      Delivery Address <span className="text-stone-400 font-normal">(Highly Recommended)</span>
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address || ''}
                      onChange={handleInputChange}
                      placeholder="Street name, Quarter, Township, City"
                      disabled={isSubmitting}
                      className="w-full px-3.5 py-2.5 text-sm rounded bg-stone-50 border border-stone-200 focus:border-brand-gold focus:bg-white focus:ring-1 focus:ring-brand-gold transition-all duration-300"
                    />
                  </div>

                  {/* Wellness consulting Notes */}
                  <div className="space-y-1.5">
                    <label className="block text-xs uppercase tracking-wider font-semibold text-stone-700 font-sans flex items-center gap-1">
                      <HeartPulse className="w-3.5 h-3.5 text-brand-red" />
                      Symptoms / Special Herb Requests <span className="text-stone-400 font-normal">(Optional)</span>
                    </label>
                    <textarea
                      name="notes"
                      value={formData.notes || ''}
                      onChange={handleInputChange}
                      rows={3}
                      placeholder="Describe your pain (e.g. chronic knee ache, sports hamstring tear) so our resident traditional practitioner can attach precise application suggestions."
                      disabled={isSubmitting}
                      className="w-full px-3.5 py-2.5 text-sm rounded bg-stone-50 border border-stone-200 focus:border-brand-gold focus:bg-white focus:ring-1 focus:ring-brand-gold transition-all duration-300 resize-none"
                    />
                  </div>

                  {/* Submission triggers */}
                  <div className="pt-4">
                    <button
                      id="place-order-submit-btn"
                      type="submit"
                      disabled={isSubmitting || basket.length === 0}
                      className={`w-full py-4 rounded text-sm uppercase tracking-widest font-bold flex items-center justify-center gap-2 transition-all duration-300 shadow-md transform cursor-pointer ${
                        basket.length === 0
                          ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                          : isSubmitting
                          ? 'bg-brand-gold text-stone-900 scale-98'
                          : 'bg-brand-red hover:bg-brand-red-dark text-white hover:shadow-brand-red/20 hover:-translate-y-0.5'
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-stone-950 border-t-transparent rounded-full animate-spin" />
                          <span>Fusing Herbal Database...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-brand-gold-light animate-pulse" />
                          <span>Place Traditional Order</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-[11px] text-stone-500 font-sans text-center mt-2 leading-relaxed">
                    📦 <b>Instant Herbal Order Proposal:</b> No immediate online banking credential required. Our dispensary will manually process this proposal, and a live coordinator will dial or email you shortly.
                  </p>

                </form>

              </div>

            </motion.div>
          ) : (
            
            /* GORGEOUS PARCHMENT CONFIRMATION CERTIFICATE */
            <motion.div
              key="checkout-placed"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto bg-[#FDFBF7] p-6 sm:p-10 rounded-xl shadow-2xl border-2 border-brand-gold/40 relative overflow-hidden text-center text-stone-800"
            >
              {/* Traditional red seal background overlay */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[180px] h-[180px] opacity-5 pointer-events-none select-none">
                <span className="font-display font-black text-[180px] text-brand-red">長</span>
              </div>

              {/* Classic corners ornamentations */}
              <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-brand-gold/45" />
              <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-brand-gold/45" />
              <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-brand-gold/45" />
              <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-brand-gold/45" />

              <div className="space-y-6">
                
                {/* Check icon badge */}
                {placedOrder.status === 'cancelled' ? (
                  <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-red-600 border border-red-200 shadow-inner">
                    <XCircle className="w-8 h-8 stroke-[2.5]" />
                  </div>
                ) : (
                  <div className="bg-brand-green/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-brand-green border border-brand-green/35 shadow-inner">
                    <CheckCircle className="w-8 h-8 stroke-[2.5]" />
                  </div>
                )}

                <div className="space-y-3">
                  <span className={`font-mono text-xs uppercase tracking-widest font-bold ${
                    placedOrder.status === 'cancelled' 
                      ? 'text-stone-500 line-through' 
                      : placedOrder.status === 'confirmed'
                      ? 'text-blue-600'
                      : placedOrder.status === 'completed'
                      ? 'text-brand-green'
                      : 'text-brand-red'
                  }`}>
                    {placedOrder.status === 'cancelled' 
                      ? 'Proposal Cancelled' 
                      : placedOrder.status === 'confirmed'
                      ? 'Proposal Confirmed'
                      : placedOrder.status === 'completed'
                      ? 'Proposal Completed Successfully'
                      : 'Proposal Placed Successfully'}
                  </span>
                  <p className="font-display text-2xl font-black text-stone-900">GREAT WALL TRADITIONAL MEDICINE</p>
                  <p className="font-sans text-[13px] text-stone-500 font-medium">Receipt ID: <span className="font-mono font-bold text-stone-800">{placedOrder.id}</span></p>
                  
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-stone-100 text-stone-700 text-xs font-mono select-none">
                      <span className={`w-2 h-2 rounded-full ${
                        placedOrder.status === 'completed' ? 'bg-brand-green' :
                        placedOrder.status === 'confirmed' ? 'bg-blue-500' :
                        placedOrder.status === 'cancelled' ? 'bg-stone-400' :
                        'bg-amber-400 animate-pulse'
                      }`} />
                      <span className="font-semibold capitalize">Status: {placedOrder.status || 'pending'}</span>
                    </div>

                    <button
                      type="button"
                      disabled={isSyncing}
                      onClick={() => handleManualSync(placedOrder.id)}
                      className="px-2.5 py-1 rounded bg-stone-200/50 hover:bg-stone-200 text-[10px] uppercase tracking-wider font-bold text-stone-600 transition-colors cursor-pointer select-none flex items-center gap-1"
                    >
                      <RefreshCw className={`w-2.5 h-2.5 ${isSyncing ? 'animate-spin' : ''}`} />
                      {isSyncing ? 'Syncing...' : 'Sync Status'}
                    </button>
                  </div>
                </div>

                <div className="h-px bg-stone-200/80 w-4/5 mx-auto" />

                {/* Main reassurance call to user or cancellation banner */}
                {placedOrder.status === 'cancelled' ? (
                  <div className="space-y-3 bg-red-50 p-5 rounded border border-red-200/60 max-w-lg mx-auto text-left">
                    <h4 className="font-display text-xs uppercase tracking-wider text-red-700 font-bold flex items-center gap-1.5 select-none">
                      <AlertCircle className="w-3.5 h-3.5 text-red-600 animate-pulse shrink-0" />
                      ORDER CANCELLED & ARCHIVED
                    </h4>
                    <p className="font-sans text-[12.5px] text-red-950 font-bold leading-relaxed">
                      {placedOrder.cancelReason || 'Administrative cancellation: Incomplete or invalid user information.'}
                    </p>
                    <p className="font-sans text-[11px] text-stone-500 leading-relaxed">
                      If you believe this is in error or require therapeutic alterations, please call our specialist lab at <b>+1 (555) 732-2115</b> or check your tracking details.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5 bg-amber-50/50 p-5 rounded border border-brand-gold/20 max-w-lg mx-auto">
                    <h4 className="font-display text-xs uppercase tracking-wider text-brand-red font-bold flex items-center justify-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-brand-gold animate-pulse" />
                      DISPENSARY ENGAGEMENT CONFIRMATION
                    </h4>
                    <p className="font-sans text-[14px] text-stone-800 font-semibold leading-relaxed">
                      "Thank you for your order! We will contact you back shortly to confirm the details."
                    </p>
                    <p className="font-sans text-[12px] text-stone-600 leading-relaxed">
                      Our traditional pharmaceutical herbalist, <b>Dr. Hein Min Oo</b>, will look over your symptoms request shortly and finalize delivery schedules directly to your phone.
                    </p>
                  </div>
                )}

                {/* Submitting Summary Items Review */}
                <div className="max-w-md mx-auto text-left space-y-3 pt-2">
                  <span className="font-display text-[11px] uppercase tracking-widest text-stone-500 font-bold block">Items Under Procurement:</span>
                  <div className="bg-stone-50 p-4 rounded border border-stone-200/50 space-y-2 text-xs font-sans max-h-[160px] overflow-y-auto">
                    {placedOrder.items.map((line, idx) => (
                      <div key={idx} className="flex justify-between items-center text-stone-700">
                        <span className="truncate max-w-[280px]">
                          {line.product.name} <span className="text-stone-400">×{line.quantity}</span>
                        </span>
                        <span className="font-mono text-stone-600">{(line.product.price * line.quantity).toLocaleString()} Ks</span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-stone-200 flex justify-between font-mono font-bold text-stone-900 text-sm">
                      <span>Total Invoice</span>
                      <span className="text-brand-red">{placedOrder.total.toLocaleString()} Ks</span>
                    </div>
                  </div>
                </div>

                {/* Customer Address Card */}
                <div className="max-w-md mx-auto text-xs text-stone-500 font-sans grid grid-cols-2 gap-2 pt-2 text-left bg-stone-50/40 p-3 rounded">
                  <div>
                    <span className="font-bold text-stone-700 block">Deliver To:</span>
                    <span>{placedOrder.customerInfo.name}</span>
                  </div>
                  <div>
                    <span className="font-bold text-stone-700 block">Active Contacts:</span>
                    <span>{placedOrder.customerInfo.phone}<br />{placedOrder.customerInfo.email}</span>
                  </div>
                </div>

                {/* Quick Cancel Section for Pending Status */}
                {placedOrder.status === 'pending' && (
                  <div className="max-w-md mx-auto p-4 border border-brand-red/20 bg-brand-red/5 rounded space-y-2 select-none my-4 text-center">
                    <p className="text-xs text-stone-750 font-sans leading-relaxed">
                      💡 Wish to alter your dosage, address, or cancel this request? You may cancel this order while it is still in review status.
                    </p>
                    <button
                      type="button"
                      disabled={isCancelling}
                      onClick={() => handleCancelOrder(placedOrder.id)}
                      className="bg-brand-red hover:bg-brand-red-dark text-white font-sans text-xs uppercase tracking-widest font-bold px-4 py-2 rounded transition-all duration-300 shadow-sm cursor-pointer disabled:bg-stone-300"
                    >
                      {isCancelling ? 'Processing cancellation...' : 'Cancel My Order Proposal'}
                    </button>
                  </div>
                )}

                {/* Back button */}
                <div className="pt-4">
                  <button
                    id="finish-order-navigate-back-btn"
                    onClick={() => setPlacedOrder(null)}
                    className="bg-stone-900 hover:bg-stone-800 text-white font-sans text-xs uppercase tracking-widest font-bold px-8 py-3 rounded transition-all duration-300 transform active:scale-95 cursor-pointer shadow-md"
                  >
                    Configure Another Order
                  </button>
                </div>

              </div>
            </motion.div>

          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
