import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  Package, 
  FileText, 
  ShieldCheck, 
  Edit, 
  Trash2, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle, 
  Lock,
  Search,
  FolderPlus,
  ArrowRight
} from 'lucide-react';
import { Product, Order } from '../types';

const IMAGE_OPTIONS = [
  { label: 'Default Medicated Spray (Cool spray design)', value: '' },
  { label: 'Medicated Spray',         value: '/images/medicated_spray_1781853219636.jpg' },
  { label: 'Pain Killing Medicament', value: '/images/pain_killing_ointment_1781853232271.jpg' },
  { label: 'Muscle Strong Oil',       value: '/images/muscle_strong_oil_1781853247262.jpg' },
  { label: 'Nourishing Herbal Tonic', value: '/images/herbal_tonic_1781853260553.jpg' },
];

interface AdminPanelProps {
  onClose: () => void;
  onRefreshCatalog: () => void;
}

export default function AdminPanel({ onClose, onRefreshCatalog }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'orders' | 'products'>('orders');
  const [dbStatus, setDbStatus] = useState<{
    configured: boolean;
    currentMode: string;
    connectionUrlMasked: string | null;
  }>({ configured: false, currentMode: 'memory', connectionUrlMasked: null });
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<(Order & { status: string })[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [infoMessage, setInfoMessage] = useState<string>('');
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [prodSearch, setProdSearch] = useState<string>('');
  const [customerConfirmedOrderIds, setCustomerConfirmedOrderIds] = useState<Record<string, boolean>>({});
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [cancelReasonPreset, setCancelReasonPreset] = useState<string>('inappropriate');
  const [customCancelReason, setCustomCancelReason] = useState<string>('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState<boolean>(false);
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '', tagline: '', description: '', price: 0,
    originalPrice: undefined, category: 'external', volume: '', sku: '',
    benefits: [], ingredients: []
  });
  const [benefitsText, setBenefitsText] = useState<string>('');
  const [ingredientsText, setIngredientsText] = useState<string>('');

  const refreshAllData = async () => {
    setLoading(true);
    try {
      const resDb = await fetch('/api/db-status');
      if (resDb.ok) {
        const dbJson = await resDb.json();
        setDbStatus({ configured: dbJson.configured, currentMode: dbJson.currentMode, connectionUrlMasked: dbJson.connectionUrlMasked });
      }
      const resProds = await fetch('/api/products');
      if (resProds.ok) setProducts(await resProds.json());
      const resOrders = await fetch('/api/orders');
      if (resOrders.ok) setOrders(await resOrders.json());
    } catch (err) {
      console.error('Failed to fetch admin dashboard payload:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (isAuthenticated) refreshAllData(); }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'admin' || passwordInput === 'admin123' || passwordInput === 'supabase') {
      setIsAuthenticated(true); setAuthError('');
    } else {
      setAuthError('Disclaimer: Access denied. Please ensure credentials matches.');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: string, cancelReason?: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, isAdmin: true, cancelReason })
      });
      if (response.ok) {
        setInfoMessage(`Proposal status successfully updated to "${nextStatus}"`);
        setTimeout(() => setInfoMessage(''), 4000);
        refreshAllData();
      }
    } catch (err) { console.error('Failed to patch order status:', err); }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Are you certain you wish to purge this proposal log? This cannot be undone.')) return;
    try {
      const response = await fetch(`/api/orders/${orderId}`, { method: 'DELETE' });
      if (response.ok) {
        setInfoMessage('Proposal log cleanly purged.');
        setTimeout(() => setInfoMessage(''), 4000);
        refreshAllData();
      }
    } catch (err) { console.error('purging request failed:', err); }
  };

  const handleStartEdit = (prod: Product) => {
    setEditingProduct(prod);
    setFormData({ ...prod });
    setBenefitsText((prod.benefits || []).join(', '));
    setIngredientsText((prod.ingredients || []).join(', '));
    setIsAddingProduct(false);
  };

  const handleStartAdd = () => {
    setEditingProduct(null);
    setFormData({
      name: '', tagline: '', description: '', price: 15.00,
      originalPrice: undefined, category: 'external', volume: '100 ml',
      sku: `GW-${Math.floor(100 + Math.random() * 900)}`, imgUrl: ''
    });
    setBenefitsText(''); setIngredientsText(''); setIsAddingProduct(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.category || !formData.sku) {
      alert('Must complete all basic requirements first (Name, SKU, Category, Price).'); return;
    }
    const compiledProduct = {
      ...formData,
      price: Number(formData.price),
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
      benefits: benefitsText.split(',').map(s => s.trim()).filter(Boolean),
      ingredients: ingredientsText.split(',').map(s => s.trim()).filter(Boolean)
    };
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(compiledProduct)
      });
      if (response.ok) {
        setInfoMessage('Herb recipe recorded successfully.');
        setIsAddingProduct(false); setEditingProduct(null);
        setTimeout(() => setInfoMessage(''), 4000);
        refreshAllData(); onRefreshCatalog();
      } else {
        const errorJson = await response.json();
        alert('Server returned error: ' + errorJson.error);
      }
    } catch (err) { console.error('Failed to submit product profile:', err); }
  };

  const handleDeleteProduct = async (prodId: string) => {
    if (!confirm('Are you certain you wish to delete this herbal formula from catalog?')) return;
    try {
      const response = await fetch(`/api/products/${prodId}`, { method: 'DELETE' });
      if (response.ok) {
        setInfoMessage('Herbal remedy removed.');
        setTimeout(() => setInfoMessage(''), 4000);
        refreshAllData(); onRefreshCatalog();
      }
    } catch (err) { console.error('Purging product failed:', err); }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/80 backdrop-blur-sm flex justify-center items-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-white rounded-lg shadow-2xl border border-stone-200/60 max-w-5xl w-full h-[90vh] flex flex-col overflow-hidden text-stone-800"
      >
        {/* TITLE BAR */}
        <div className="bg-stone-950 text-white px-6 py-4 flex justify-between items-center border-b border-brand-gold/25 select-none shrink-0">
          <div className="flex items-center space-x-3">
            <div className="bg-brand-red p-1.5 rounded-sm border border-brand-red-dark">
              <ShieldCheck className="w-5 h-5 text-brand-gold" />
            </div>
            <div>
              <h3 className="font-display font-black text-sm tracking-widest text-stone-100 uppercase">Great Wall Dispensary Director Portal</h3>
              <p className="font-sans text-[10px] text-brand-gold tracking-wider uppercase font-semibold">Authentic Herbs & Order Command Center</p>
            </div>
          </div>
          <button onClick={onClose} className="text-stone-400 hover:text-white transition-colors p-1.5 hover:bg-white/5 rounded-full cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* LOCK SCREEN */}
        {!isAuthenticated ? (
          <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 bg-stone-50 text-center select-none">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="max-w-md w-full bg-white p-8 rounded-lg border border-stone-200 shadow-md space-y-6">
              <div className="mx-auto w-14 h-14 rounded-full bg-brand-red/10 flex items-center justify-center text-brand-red">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-display text-xl font-bold text-stone-900 tracking-wide">Director Gatekeeper</h4>
                <p className="font-sans text-xs text-stone-500">Please identify yourself to access orders database and modify herb recipe catalogs.</p>
              </div>
              <form onSubmit={handleLogin} className="space-y-4">
                <input
                  type="password"
                  placeholder="Enter Gate Passphrase (e.g. admin123)"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full text-xs font-mono py-3 px-4 bg-stone-50 border border-stone-300 rounded focus:border-brand-red focus:bg-white outline-none transition-all"
                  required
                />
                {authError && <p className="text-[11px] text-brand-red font-semibold bg-brand-red/5 p-2 rounded">{authError}</p>}
                <button type="submit" className="w-full bg-stone-950 text-white font-display text-xs tracking-widest font-bold uppercase py-3.5 hover:bg-brand-red transition-all duration-300 cursor-pointer">
                  Verify Credentials
                </button>
              </form>
              <div className="pt-2 border-t border-stone-100 flex flex-col items-center gap-2">
                <span className="text-[11px] text-stone-400">Convenience testing mode active:</span>
                <button onClick={() => setIsAuthenticated(true)} className="inline-flex items-center gap-1.5 text-xs text-brand-red hover:text-brand-red-dark font-bold uppercase tracking-widest cursor-pointer">
                  Skip To Direct Access <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="flex-1 flex overflow-hidden bg-stone-50">

            {/* LEFT NAV */}
            <div className="w-48 bg-stone-950 border-r border-stone-800 flex flex-col justify-between shrink-0 select-none">
              <div className="py-6 space-y-1.5">
                {[
                  { id: 'orders', label: 'Proposals Log', icon: FileText, count: orders.length },
                  { id: 'products', label: 'Products Inventory', icon: Package, count: products.length }
                ].map((menuItem) => {
                  const Icon = menuItem.icon;
                  const isCur = activeTab === menuItem.id;
                  return (
                    <button
                      key={menuItem.id}
                      onClick={() => { setActiveTab(menuItem.id as any); setIsAddingProduct(false); setEditingProduct(null); }}
                      className={`w-full flex items-center justify-between px-5 py-3.5 text-xs font-display tracking-widest font-bold uppercase transition-all text-left cursor-pointer ${isCur ? 'bg-brand-red text-white border-l-4 border-brand-gold' : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900/60'}`}
                    >
                      <div className="flex items-center gap-2.5"><Icon className="w-4 h-4" /><span>{menuItem.label}</span></div>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${isCur ? 'bg-white/20 text-white' : 'bg-stone-800 text-stone-400'}`}>{menuItem.count}</span>
                    </button>
                  );
                })}
              </div>
              <div className="p-4 bg-stone-900/50 border-t border-stone-800 text-[11px] text-stone-500 space-y-2.5">
                <div className="flex justify-between">
                  <span>Database Link:</span>
                  <span className={dbStatus.currentMode === 'postgresql' ? 'text-brand-green font-bold' : 'text-amber-500'}>{dbStatus.currentMode === 'postgresql' ? 'Online' : 'Memory'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Active Catalog:</span>
                  <span className="text-stone-300 font-mono">{products.length} Herb types</span>
                </div>
                <button onClick={refreshAllData} className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded bg-white/5 hover:bg-white/10 text-[10px] text-brand-gold uppercase tracking-widest font-bold transition-all cursor-pointer">
                  <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} /> Sync Database
                </button>
              </div>
            </div>

            {/* RIGHT WORK AREA */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="bg-white border-b border-stone-200 px-6 py-3 shrink-0 flex items-center justify-between select-none">
                <div className="flex items-center space-x-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${dbStatus.currentMode === 'postgresql' ? 'bg-brand-green animate-pulse' : 'bg-amber-400 animate-bounce'}`} />
                  <span className="text-xs text-stone-500 font-medium font-sans">
                    {dbStatus.currentMode === 'postgresql' ? 'Securely connected to Cloud PostgreSQL database' : 'Running local memory backup fallback cluster'}
                  </span>
                </div>
                {infoMessage && (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-brand-green/10 border border-brand-green/30 text-brand-green text-[11px] px-3 py-1 rounded flex items-center gap-1.5 font-sans font-semibold">
                    <CheckCircle className="w-3.5 h-3.5" /><span>{infoMessage}</span>
                  </motion.div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-6">

                {/* ORDERS TAB */}
                {activeTab === 'orders' && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-stone-200 pb-4 select-none">
                      <div>
                        <h4 className="font-display font-bold text-lg text-stone-900 uppercase tracking-wide">Client GGW Product Proposals</h4>
                        <p className="font-sans text-xs text-stone-500">B2B quotation and delivery proposals submitted by clients on the main website.</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map(tab => (
                          <button key={tab} onClick={() => setOrderFilter(tab)}
                            className={`px-3 py-1.5 rounded text-[10px] uppercase font-bold tracking-wider cursor-pointer ${orderFilter === tab ? 'bg-stone-900 text-white' : 'bg-stone-200/60 text-stone-600 hover:bg-stone-200'}`}>
                            {tab}
                          </button>
                        ))}
                      </div>
                    </div>

                    {loading && orders.length === 0 ? (
                      <div className="text-center py-16 space-y-3">
                        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-stone-400" />
                        <p className="text-xs text-stone-500 font-sans">Syncing orders data...</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {orders.filter(o => orderFilter === 'all' || o.status === orderFilter).length === 0 ? (
                          <div className="text-center py-16 bg-white rounded border border-stone-200 select-none">
                            <FileText className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                            <p className="text-xs text-stone-500 font-sans">No matching proposals cataloged under "{orderFilter}".</p>
                          </div>
                        ) : (
                          orders.filter(o => orderFilter === 'all' || o.status === orderFilter).map((o) => (
                            <div key={o.id} className="bg-white rounded border border-stone-200 p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                              <div className="absolute top-0 left-0 w-1.5 h-full bg-stone-900" />
                              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-stone-100 pb-4">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-xs font-bold text-stone-900 bg-stone-100 px-2 py-0.5 rounded border border-stone-200/50">Proposal {o.id}</span>
                                    <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded tracking-widest ${
                                      o.status === 'completed' ? 'bg-brand-green/10 text-brand-green border border-brand-green/20' :
                                      o.status === 'confirmed' ? 'bg-blue-50 text-blue-600 border border-blue-200/40' :
                                      o.status === 'cancelled' ? 'bg-stone-100 text-stone-400' :
                                      'bg-amber-50 text-amber-600 border border-amber-200/40'
                                    }`}>{o.status}</span>
                                  </div>
                                  <span className="text-[11px] text-stone-400 font-sans block mt-1">Submitted: {o.timestamp}</span>
                                </div>
                                <div className="flex items-center gap-2 select-none">
                                  <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Proposal State:</span>
                                  <select
                                    value={o.status}
                                    onChange={(e) => {
                                      if (e.target.value === 'cancelled') { setCancellingOrderId(o.id); setCancelReasonPreset('inappropriate'); setCustomCancelReason(''); }
                                      else handleUpdateOrderStatus(o.id, e.target.value);
                                    }}
                                    className="border border-stone-300 rounded text-xs px-2.5 py-1.5 bg-stone-50 font-sans hover:bg-white outline-none cursor-pointer focus:border-brand-red"
                                  >
                                    <option value="pending">Pending</option>
                                    <option value="confirmed">Confirmed</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                  </select>
                                  <button onClick={() => handleDeleteOrder(o.id)} className="p-1.5 border border-stone-300 rounded hover:bg-brand-red/5 hover:text-brand-red transition-all cursor-pointer">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4">
                                <div className="md:col-span-4 space-y-2.5 border-r border-stone-100 pr-4">
                                  <span className="text-[10px] text-brand-red uppercase font-black tracking-widest block">Demographics</span>
                                  <div className="text-xs space-y-1.5 font-sans">
                                    <p className="font-bold text-stone-900">{o.customerInfo.name}</p>
                                    <p className="text-stone-600">Phone: {o.customerInfo.phone}</p>
                                    <p className="text-stone-600">Email: {o.customerInfo.email}</p>
                                    <p className="text-stone-600 leading-relaxed"><span className="font-semibold block text-stone-800">Dispatch Location:</span>{o.customerInfo.address}</p>
                                    {o.customerInfo.notes && (
                                      <div className="bg-amber-500/5 p-2 rounded border border-amber-500/10 text-stone-600 mt-2 italic">
                                        <span className="font-bold text-[10px] text-amber-700 block not-italic">Symptom Note/Special instruct:</span>
                                        "{o.customerInfo.notes}"
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <div className="md:col-span-5 space-y-2.5">
                                  <span className="text-[10px] text-brand-green uppercase font-black tracking-widest block font-sans">Herbal Formulation Basket</span>
                                  <div className="space-y-1.5 select-none">
                                    {o.items.map((item, idx) => (
                                      <div key={idx} className="flex justify-between items-center bg-stone-50 rounded border border-stone-100 p-2 text-xs">
                                        <div className="font-sans">
                                          <p className="font-bold text-stone-900">{item.product.name}</p>
                                          <p className="text-[10px] text-stone-400 font-mono">SKU: {item.product.sku} | qty: {item.quantity}</p>
                                        </div>
                                        <span className="font-mono text-stone-800 font-semibold">{(item.product.price * item.quantity).toLocaleString()} Ks</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <div className="md:col-span-3 bg-stone-50 p-4 rounded border border-stone-100 flex flex-col justify-between text-xs space-y-1 font-mono">
                                  <span className="text-[10px] text-stone-400 uppercase font-bold tracking-wider font-sans border-b border-stone-200 pb-1.5 mb-2 block select-none">Summary</span>
                                  <div className="flex justify-between"><span>Subtotal:</span><span>{o.subtotal.toLocaleString()} Ks</span></div>
                                  <div className="flex justify-between"><span>Tax of state:</span><span>{o.tax.toLocaleString()} Ks</span></div>
                                  <div className="flex justify-between text-brand-gold font-sans font-medium"><span>Dispatch Fee:</span><span>{o.shipping === 0 ? 'FREE' : `${o.shipping.toLocaleString()} Ks`}</span></div>
                                  <div className="border-t border-stone-200 my-2 pt-2 flex justify-between font-bold text-stone-900 text-[14px]"><span className="font-sans">Total:</span><span>{o.total.toLocaleString()} Ks</span></div>
                                </div>
                              </div>

                              <div className="mt-5 pt-4 border-t border-stone-200 flex flex-col gap-3 text-left">
                                <span className="text-[10px] uppercase font-black tracking-widest text-[#946c19] block font-sans">Dispensary Workflow Coordinator</span>
                                {o.status === 'pending' && (
                                  <div className="flex flex-wrap items-center justify-between gap-4 bg-amber-500/5 border border-amber-500/25 p-3.5 rounded w-full">
                                    <div className="space-y-0.5 max-w-lg">
                                      <p className="text-xs font-bold text-stone-900 font-sans">New Proposal Awaiting Review</p>
                                      <p className="text-[11px] text-stone-500 font-sans leading-relaxed">Validate medical request requirements. Confirm to move order state to "Confirmed" prior to customer follow-up contact.</p>
                                    </div>
                                    <div className="flex gap-2">
                                      <button type="button" onClick={() => handleUpdateOrderStatus(o.id, 'confirmed')} className="bg-brand-red hover:bg-brand-red-dark text-white px-4 py-2 rounded text-xs uppercase tracking-wider font-bold shadow-sm transition-all cursor-pointer">Confirm Order</button>
                                      <button type="button" onClick={() => { setCancellingOrderId(o.id); setCancelReasonPreset('inappropriate'); setCustomCancelReason(''); }} className="bg-white hover:bg-stone-50 border border-stone-300 text-stone-700 px-3.5 py-2 rounded text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer">Cancel Order</button>
                                    </div>
                                  </div>
                                )}
                                {o.status === 'confirmed' && (
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-sky-500/5 border border-sky-500/20 p-3.5 rounded w-full">
                                    <div className="flex items-start gap-2.5">
                                      <input type="checkbox" id={`confirm-contact-${o.id}`} checked={!!customerConfirmedOrderIds[o.id]}
                                        onChange={(e) => setCustomerConfirmedOrderIds(prev => ({ ...prev, [o.id]: e.target.checked }))}
                                        className="w-4 h-4 border-stone-300 rounded mt-0.5 cursor-pointer accent-emerald-600"
                                      />
                                      <div className="space-y-0.5">
                                        <label htmlFor={`confirm-contact-${o.id}`} className="text-xs font-bold text-stone-900 font-sans cursor-pointer block">Customer Contact Verification Confirmed</label>
                                        <p className="text-[11px] text-stone-500 font-sans max-w-md">Confirm that both the shop and the customer have connected via phone or email, and both have agreed to the active receipt details.</p>
                                      </div>
                                    </div>
                                    <div className="flex gap-2 self-end sm:self-center shrink-0">
                                      <button type="button" disabled={!customerConfirmedOrderIds[o.id]} onClick={() => handleUpdateOrderStatus(o.id, 'completed')}
                                        className={`px-4 py-2 rounded text-xs uppercase font-bold tracking-wider transition-all duration-300 flex items-center gap-1.5 ${customerConfirmedOrderIds[o.id] ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer' : 'bg-stone-200 text-stone-400 cursor-not-allowed'}`}>
                                        <CheckCircle className="w-4 h-4" /> Complete Order
                                      </button>
                                      <button type="button" onClick={() => { setCancellingOrderId(o.id); setCancelReasonPreset('inappropriate'); setCustomCancelReason(''); }} className="bg-white hover:bg-stone-100 border border-stone-300 text-stone-700 px-3 py-2 rounded text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer">Cancel Order</button>
                                    </div>
                                  </div>
                                )}
                                {o.status === 'completed' && (
                                  <div className="bg-emerald-500/5 border border-emerald-500/25 p-3.5 rounded flex items-center justify-between gap-4 w-full">
                                    <div className="space-y-0.5">
                                      <p className="text-xs font-bold text-emerald-700 font-sans flex items-center gap-1"><CheckCircle className="w-4 h-4 text-emerald-600" /> Dispensed & Completed</p>
                                      <p className="text-[11px] text-stone-500 font-sans leading-relaxed">This B2B remedy proposal has been confirmed with the customer, assembled at the Great Wall pharmacy lab, and successfully dispatched.</p>
                                    </div>
                                    <button type="button" onClick={() => handleUpdateOrderStatus(o.id, 'pending')} className="text-[10px] text-stone-500 border border-stone-200 px-2.5 py-1.5 rounded bg-white hover:bg-stone-50 font-sans uppercase font-bold tracking-wider cursor-pointer transition-all shrink-0">Re-open Proposal</button>
                                  </div>
                                )}
                                {o.status === 'cancelled' && (
                                  <div className="bg-stone-50 border border-stone-200 p-3.5 rounded flex items-center justify-between gap-4 w-full">
                                    <div className="space-y-0.5">
                                      <p className="text-xs font-bold text-stone-600 font-sans">Cancelled/Deactivated Proposal</p>
                                      <p className="text-[11px] text-stone-500 font-sans">This request was cancelled. No procurement actions are being taken.</p>
                                    </div>
                                    <button type="button" onClick={() => handleUpdateOrderStatus(o.id, 'pending')} className="text-[11px] text-brand-red bg-white border border-stone-300 hover:bg-stone-50 px-3 py-1.5 rounded font-sans uppercase font-bold tracking-wider cursor-pointer shrink-0">Reopen Proposal</button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* PRODUCTS TAB */}
                {activeTab === 'products' && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-stone-200 pb-4 select-none">
                      <div>
                        <h4 className="font-display font-bold text-lg text-stone-900 uppercase tracking-wide">GW Apothecary Inventory</h4>
                        <p className="font-sans text-xs text-stone-500">Edit, add, or alter product items listed in the active client catalog.</p>
                      </div>
                      {!isAddingProduct && !editingProduct && (
                        <button onClick={handleStartAdd} className="inline-flex items-center gap-1.5 bg-brand-red hover:bg-brand-red-dark text-white text-xs font-display tracking-wider font-bold uppercase px-4 py-2.5 rounded shadow-sm hover:shadow transition-all cursor-pointer">
                          <FolderPlus className="w-4 h-4 text-brand-gold animate-bounce" /> Record New Product item
                        </button>
                      )}
                    </div>

                    {(isAddingProduct || editingProduct) && (
                      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-stone-100 rounded border border-stone-300 p-6 space-y-4">
                        <div className="flex justify-between items-center border-b border-stone-300 pb-2 select-none">
                          <h5 className="font-display text-sm font-bold tracking-wider text-brand-red uppercase">
                            {editingProduct ? `Modify Remedy Formula (${editingProduct.id})` : 'Catalog New Apothecary Botanical Formula'}
                          </h5>
                          <button onClick={() => { setIsAddingProduct(false); setEditingProduct(null); }} className="text-stone-500 hover:text-stone-900 font-sans text-xs underline uppercase tracking-widest cursor-pointer">Close Form</button>
                        </div>

                        <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-12 gap-5 text-xs font-sans">
                          <div className="md:col-span-6 space-y-1">
                            <label className="font-semibold text-stone-600 block">Herbal Remedy Name *</label>
                            <input type="text" required value={formData.name || ''} onChange={(e) => setFormData(v => ({ ...v, name: e.target.value }))} placeholder="e.g. Great Wall Healing Salve" className="w-full bg-white border border-stone-300 rounded p-2 focus:border-brand-red outline-none" />
                          </div>
                          <div className="md:col-span-3 space-y-1">
                            <label className="font-semibold text-stone-600 block">Unit SKU Identifier *</label>
                            <input type="text" required value={formData.sku || ''} onChange={(e) => setFormData(v => ({ ...v, sku: e.target.value }))} placeholder="e.g. GW-SALVE-50" className="w-full bg-white border border-stone-300 rounded p-2 focus:border-brand-red outline-none" />
                          </div>
                          <div className="md:col-span-3 space-y-1">
                            <label className="font-semibold text-stone-600 block">Herbal Category Tab *</label>
                            <select value={formData.category || 'external'} onChange={(e) => setFormData(v => ({ ...v, category: e.target.value as any }))} className="w-full bg-white border border-stone-300 rounded p-2 focus:border-brand-red outline-none h-[34px] cursor-pointer">
                              <option value="external">External Relief (Sprays/Ointment)</option>
                              <option value="wellness">Internal Wellness (Tonics/Herbs)</option>
                            </select>
                          </div>
                          <div className="md:col-span-8 space-y-1">
                            <label className="font-semibold text-stone-600 block">Tagline / Short Focus</label>
                            <input type="text" value={formData.tagline || ''} onChange={(e) => setFormData(v => ({ ...v, tagline: e.target.value }))} placeholder="e.g. Rapid soothing muscle restoration warmth" className="w-full bg-white border border-stone-300 rounded p-2 focus:border-brand-red outline-none" />
                          </div>
                          <div className="md:col-span-4 space-y-1">
                            <label className="font-semibold text-stone-600 block">Dispensary Pack Size / Volume</label>
                            <input type="text" value={formData.volume || ''} onChange={(e) => setFormData(v => ({ ...v, volume: e.target.value }))} placeholder="e.g. 100 ml, 50 g, 60 Capsules" className="w-full bg-white border border-stone-300 rounded p-2 focus:border-brand-red outline-none" />
                          </div>
                          <div className="md:col-span-12 space-y-1">
                            <label className="font-semibold text-stone-600 block">Expanded Herbal Description</label>
                            <textarea rows={3} value={formData.description || ''} onChange={(e) => setFormData(v => ({ ...v, description: e.target.value }))} placeholder="Describe medicinal action, target symptom networks, origin and cooling properties..." className="w-full bg-white border border-stone-300 rounded p-2 focus:border-brand-red outline-none font-sans" />
                          </div>
                          <div className="md:col-span-4 space-y-1">
                            <label className="font-semibold text-stone-600 block">Retail Price (MMK / Ks) *</label>
                            <input type="number" step="1" required value={formData.price || ''} onChange={(e) => setFormData(v => ({ ...v, price: Number(e.target.value) }))} placeholder="15000" className="w-full bg-white border border-stone-300 rounded p-2 focus:border-brand-red outline-none" />
                          </div>
                          <div className="md:col-span-4 space-y-1">
                            <label className="font-semibold text-stone-600 block">Original Price (Strikeout, Optional)</label>
                            <input type="number" step="1" value={formData.originalPrice || ''} onChange={(e) => setFormData(v => ({ ...v, originalPrice: e.target.value ? Number(e.target.value) : undefined }))} placeholder="e.g. 18000" className="w-full bg-white border border-stone-300 rounded p-2 focus:border-brand-red outline-none" />
                          </div>

                          {/* IMAGE PICKER — uses public/images/ paths, no imports needed */}
                          <div className="md:col-span-4 space-y-1">
                            <label className="font-semibold text-stone-600 block">Product Image</label>
                            <select value={formData.imgUrl || ''} onChange={(e) => setFormData(v => ({ ...v, imgUrl: e.target.value }))} className="w-full bg-white border border-stone-300 rounded p-2 focus:border-brand-red outline-none h-[34px] cursor-pointer">
                              {IMAGE_OPTIONS.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                              ))}
                            </select>
                            {formData.imgUrl && (
                              <img src={formData.imgUrl} alt="Preview" className="mt-2 h-20 w-20 object-cover rounded border border-stone-200" />
                            )}
                          </div>

                          <div className="md:col-span-6 space-y-1">
                            <label className="font-semibold text-stone-600 block">Core Product Benefits (comma-separated)</label>
                            <input type="text" value={benefitsText} onChange={(e) => setBenefitsText(e.target.value)} placeholder="e.g. Alleviates soreness, Eases joint stiffness" className="w-full bg-white border border-stone-300 rounded p-2 focus:border-brand-red outline-none" />
                          </div>
                          <div className="md:col-span-6 space-y-1">
                            <label className="font-semibold text-stone-600 block">Ingredients (comma-separated)</label>
                            <input type="text" value={ingredientsText} onChange={(e) => setIngredientsText(e.target.value)} placeholder="e.g. Peppermint Oil, Ginseng extract" className="w-full bg-white border border-stone-300 rounded p-2 focus:border-brand-red outline-none" />
                          </div>

                          <div className="md:col-span-12 flex justify-end gap-2.5 pt-2 select-none">
                            <button type="button" onClick={() => { setIsAddingProduct(false); setEditingProduct(null); }} className="px-4 py-2 border border-stone-300 rounded bg-white font-bold hover:bg-stone-50 cursor-pointer text-stone-600">Discard</button>
                            <button type="submit" className="px-5 py-2 bg-brand-red hover:bg-brand-red-dark text-white rounded font-bold uppercase tracking-wider shadow cursor-pointer text-brand-gold">Record Herb Formulation</button>
                          </div>
                        </form>
                      </motion.div>
                    )}

                    <div className="space-y-4">
                      <div className="relative max-w-sm select-none">
                        <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5 pointer-events-none" />
                        <input type="text" placeholder="Search medicines catalog (ID, name, SKU)..." value={prodSearch} onChange={(e) => setProdSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 bg-white rounded border border-stone-300/80 text-xs focus:border-brand-red outline-none" />
                      </div>
                      {loading && products.length === 0 ? (
                        <div className="text-center py-12"><RefreshCw className="w-8 h-8 animate-spin mx-auto text-stone-400" /></div>
                      ) : (
                        <div className="bg-white border rounded border-stone-200 overflow-hidden">
                          <table className="w-full text-left border-collapse text-xs select-none">
                            <thead>
                              <tr className="bg-stone-950 text-white font-display text-[10px] uppercase tracking-wider border-b border-brand-gold/10">
                                <th className="p-3.5 pl-5">SKU / ID</th>
                                <th className="p-3.5">Remedy Name & Subtext</th>
                                <th className="p-3.5">Category</th>
                                <th className="p-3.5">Price</th>
                                <th className="p-3.5">Volume</th>
                                <th className="p-3.5 text-right pr-5">Admin Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200 font-sans">
                              {products
                                .filter(p => !prodSearch.trim() ||
                                  p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
                                  p.sku.toLowerCase().includes(prodSearch.toLowerCase()) ||
                                  p.id.toLowerCase().includes(prodSearch.toLowerCase())
                                )
                                .map((p) => (
                                  <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                                    <td className="p-3.5 pl-5 font-mono text-stone-500">
                                      <span className="font-bold text-stone-800 block text-[11px]">{p.sku}</span>
                                      id: {p.id}
                                    </td>
                                    <td className="p-3.5">
                                      <span className="font-bold text-stone-900 block text-[13px]">{p.name}</span>
                                      <span className="text-[11px] text-stone-500 italic block">{p.tagline}</span>
                                    </td>
                                    <td className="p-3.5">
                                      <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-bold tracking-widest ${p.category === 'external' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>{p.category}</span>
                                    </td>
                                    <td className="p-3.5 font-mono font-bold text-stone-900">
                                      {p.price.toLocaleString()} Ks
                                      {p.originalPrice && <span className="text-stone-400 line-through text-[10px] pl-1.5 font-normal">{p.originalPrice.toLocaleString()} Ks</span>}
                                    </td>
                                    <td className="p-3.5 text-stone-600">{p.volume}</td>
                                    <td className="p-3 text-right pr-5 select-none space-x-1">
                                      <button onClick={() => handleStartEdit(p)} className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-stone-200 rounded bg-white hover:bg-stone-100 text-stone-700 font-medium transition-colors cursor-pointer">
                                        <Edit className="w-3 h-3 text-stone-500" /><span>Alter</span>
                                      </button>
                                      <button onClick={() => handleDeleteProduct(p.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-stone-200 rounded bg-white hover:bg-brand-red/5 hover:text-brand-red text-stone-700 hover:border-brand-red/30 transition-colors cursor-pointer">
                                        <Trash2 className="w-3 h-3" /><span>Purge</span>
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        )}

        {/* CANCELLATION MODAL */}
        {cancellingOrderId && (
          <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-[2px] z-50 flex items-center justify-center p-4 min-h-screen">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#fcfbf9] border border-stone-300 rounded shadow-xl max-w-lg w-full overflow-hidden flex flex-col font-sans">
              <div className="bg-stone-900 text-[#dfc38a] p-4 border-b border-stone-800">
                <h4 className="font-display font-black text-xs uppercase tracking-widest flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-brand-gold animate-pulse" /> Prescription Proposal Cancellation Guidance
                </h4>
                <p className="text-[10px] text-stone-400 mt-1">Active Receipt ID: <span className="font-mono font-bold text-stone-200">{cancellingOrderId}</span></p>
              </div>
              <div className="p-5 space-y-4 text-xs text-stone-700 max-h-[70vh] overflow-y-auto">
                <p className="font-medium text-stone-800">Please designate the official reason for archiving this proposal:</p>
                <div className="space-y-3">
                  {[
                    { id: 'inappropriate', title: 'Inappropriate User Information / Medical Flag 🔐', desc: 'The admin has cancelled your order due to inappropriate or invalid user information. Please check your contact/delivery notes or call our specialist coordinators.' },
                    { id: 'stock',         title: 'Dispensing Formulation Out Of Stock 📦',          desc: 'Certain key traditional herbal items in this formulation are currently out of stock or unavailable at our pharmacy lab.' },
                    { id: 'customer',      title: 'Requested by Customer 📞',                        desc: 'This remedy proposal has been cancelled in accordance with your explicit customer request.' },
                  ].map(opt => (
                    <label key={opt.id} className="flex items-start gap-2.5 p-3 rounded border border-stone-200 bg-white hover:bg-stone-50 cursor-pointer transition-colors">
                      <input type="radio" name="cancel_preset" checked={cancelReasonPreset === opt.id} onChange={() => setCancelReasonPreset(opt.id)} className="w-4 h-4 border-stone-300 mt-0.5 accent-brand-red cursor-pointer" />
                      <div className="space-y-0.5">
                        <span className="font-bold text-stone-900">{opt.title}</span>
                        <p className="text-[10.5px] text-stone-500 leading-relaxed">"{opt.desc}"</p>
                      </div>
                    </label>
                  ))}
                  <label className="flex items-start gap-2.5 p-3 rounded border border-stone-200 bg-white hover:bg-stone-50 cursor-pointer transition-colors">
                    <input type="radio" name="cancel_preset" checked={cancelReasonPreset === 'custom'} onChange={() => setCancelReasonPreset('custom')} className="w-4 h-4 border-stone-300 mt-0.5 accent-brand-red cursor-pointer" />
                    <div className="space-y-1 w-full">
                      <span className="font-bold text-stone-900">Custom Administration Override Reason ✍️</span>
                      <p className="text-[11px] text-stone-500">Craft a bespoke cancellation reason for this specific patient manual log.</p>
                      {cancelReasonPreset === 'custom' && (
                        <textarea value={customCancelReason} onChange={(e) => setCustomCancelReason(e.target.value)} placeholder="Type customer-facing explanation..." className="w-full mt-2 bg-stone-50 border border-stone-300 rounded p-2 focus:border-brand-red outline-none text-xs text-stone-800 h-20 font-sans resize-none" />
                      )}
                    </div>
                  </label>
                </div>
              </div>
              <div className="bg-stone-100 border-t border-stone-200 p-4 flex items-center justify-end gap-2.5">
                <button type="button" onClick={() => setCancellingOrderId(null)} className="bg-white hover:bg-stone-50 border border-stone-300 text-stone-700 text-xs px-4 py-2 rounded uppercase font-bold cursor-pointer">Keep Active</button>
                <button type="button"
                  onClick={() => {
                    const reasons: Record<string, string> = {
                      inappropriate: 'The admin has cancelled your order due to inappropriate or invalid user information. Please check your contact/delivery notes or call our specialist coordinators.',
                      stock:         'Certain key traditional herbal items in this formulation are currently out of stock or unavailable at our pharmacy lab.',
                      customer:      'This remedy proposal has been cancelled in accordance with your explicit customer request.',
                      custom:        customCancelReason.trim() || 'Cancelled by dispensary administration.',
                    };
                    handleUpdateOrderStatus(cancellingOrderId, 'cancelled', reasons[cancelReasonPreset]);
                    setCancellingOrderId(null);
                  }}
                  className="bg-brand-red hover:bg-[#801818] text-white text-xs px-4 py-2 rounded shadow-sm uppercase font-black tracking-wider cursor-pointer"
                >
                  Revoke Proposal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </motion.div>
    </div>
  );
}