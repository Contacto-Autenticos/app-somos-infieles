import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { 
  CreditCard, 
  Search, 
  RefreshCcw, 
  Calendar, 
  Filter, 
  Download,
  User,
  Mail,
  Phone,
  MapPin,
  Home,
  Building,
  LogOut,
  CircleUser,
  Smartphone,
  BellRing
} from 'lucide-react';
import AdminLogin from './AdminLogin';
import './Admin.css';

const Admin = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const isAuthLocal = localStorage.getItem('adminAuth') === 'true';
    const isAuthCookie = document.cookie.includes('adminAuth=true');
    return isAuthLocal || isAuthCookie;
  });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ 
    total: 0, 
    confirmed: 0, 
    pendingPayment: 0, 
    revenue: 0, 
    pendingDispatch: 0 
  });
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
    
    const checkStandalone = () => {
      const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
      setIsStandalone(!!isStandaloneMode);
    };
    checkStandalone();
    
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    mediaQuery.addEventListener('change', checkStandalone);
    return () => mediaQuery.removeEventListener('change', checkStandalone);
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('compradores_somos_infieles')
        .select('*')
        .order('created_at', { ascending: false });

      if (dateFrom) {
        query = query.gte('created_at', `${dateFrom}T00:00:00`);
      }
      if (dateTo) {
        query = query.lte('created_at', `${dateTo}T23:59:59`);
      }

      const { data, error } = await query;

      if (error) throw error;

      setOrders(data || []);
      calculateStats(data || []);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDespacho = async (id, currentStatus) => {
    try {
      const { error } = await supabase
        .from('compradores_somos_infieles')
        .update({ despachado: !currentStatus })
        .eq('id', id);

      if (error) throw error;

      // Update local state
      setOrders(prev => prev.map(o => o.id === id ? { ...o, despachado: !currentStatus } : o));
    } catch (err) {
      console.error('Error updating despacho:', err);
      alert('No se pudo actualizar el estado de despacho.');
    }
  };

  const handleUpdateEnvio = async (id, numeroGuia, transportadora) => {
    try {
      const { error } = await supabase
        .from('compradores_somos_infieles')
        .update({ numero_guia: numeroGuia, transportadora: transportadora })
        .eq('id', id);

      if (error) throw error;

      // Update local state
      setOrders(prev => prev.map(o => o.id === id ? { ...o, numero_guia: numeroGuia, transportadora: transportadora } : o));
    } catch (err) {
      console.error('Error updating shipping info:', err);
    }
  };

  const calculateStats = (data) => {
    const total = data.length;
    const confirmed = data.filter(o => o.estado_pago === 'pagado').length;
    const pendingPayment = data.filter(o => o.estado_pago !== 'pagado').length;
    
    const revenue = data
      .filter(o => o.estado_pago === 'pagado')
      .reduce((acc, o) => acc + (o.precio_usd || 0), 0);
      
    const pendingDispatch = data.filter(o => 
      (o.paquete === 'physical' || o.paquete === 'vip') && 
      o.estado_pago === 'pagado' && 
      !o.despachado
    ).length;

    setStats({ total, confirmed, pendingPayment, revenue, pendingDispatch });
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }) + ' ' + date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPackageLabel = (pkg) => {
    switch(pkg) {
      case 'digital': return 'Solo Digital (PDF)';
      case 'physical': return 'Solo Físico';
      case 'vip': return 'Experiencia VIP';
      default: return pkg;
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('adminAuth');
    document.cookie = "adminAuth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    localStorage.setItem('adminAuth', 'true');
    // Set cookie to expire in 1 year
    const expireDate = new Date();
    expireDate.setFullYear(expireDate.getFullYear() + 1);
    document.cookie = `adminAuth=true; expires=${expireDate.toUTCString()}; path=/; max-age=31536000; Secure; SameSite=Lax`;
  };

  const handleInstallApp = async () => {
    if (window.deferredPrompt) {
      window.deferredPrompt.prompt();
      const { outcome } = await window.deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        console.log('Usuario aceptó instalar la app');
      }
      window.deferredPrompt = null;
    } else {
      alert("La aplicación ya está instalada o tu navegador no soporta esta función.");
    }
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const urlBase64ToUint8Array = (base64String) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/\-/g, '+')
      .replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const handleEnablePush = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      alert('Tu navegador no soporta notificaciones push.');
      return;
    }
  
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        alert('Permiso de notificaciones denegado.');
        return;
      }
  
      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      
      if (!subscription) {
        const VAPID_PUBLIC_KEY = 'BI14YFPZRs_QS2ElH4Jkf7zcXgYbtSc4f6lmTIx7Dpcq9oZqWIrXKxnbWQ8nSjHzvrXk1mCny0Ghu054a3lFQ24';
        const convertedVapidKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY);
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: convertedVapidKey
        });
      }
  
      const subJSON = subscription.toJSON();
      const { error } = await supabase
        .from('admin_push_subscriptions')
        .upsert({
          endpoint: subJSON.endpoint,
          keys_p256dh: subJSON.keys.p256dh,
          keys_auth: subJSON.keys.auth
        }, { onConflict: 'endpoint' });
  
      if (error) throw error;
      alert('¡Notificaciones activadas exitosamente!');
    } catch (error) {
      console.error('Error al suscribirse a push:', error);
      alert('Hubo un error al activar las notificaciones.');
    }
  };

  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleLoginSuccess} />;
  }

  return (
    <div className="admin-container">
      <nav className="admin-navbar">
        <div className="admin-logo">
          <span className="somos">Somos</span> <span className="infieles">Infieles</span>
        </div>
        
        <div className="navbar-actions">
          <div className="navbar-desktop-actions" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button 
              className="btn-nav btn-nav-home desktop-only"
              onClick={handleGoHome}
            >
              <Home size={18} /> <span>Ir a Inicio</span>
            </button>
            
            {!isStandalone && (
              <button 
                className="btn-nav btn-nav-install desktop-only"
                onClick={handleInstallApp}
              >
                <Smartphone size={18} /> <span>Instalar App</span>
              </button>
            )}
          </div>

          <div className="user-profile" onClick={() => setShowDropdown(!showDropdown)}>
            <CircleUser size={28} color="var(--color-gold)" />
            
            {showDropdown && (
              <div className="profile-dropdown" onClick={e => e.stopPropagation()}>
                <div className="dropdown-header">
                  <span className="dropdown-user-name">CEO-admin</span>
                  <span className="dropdown-user-role">Administrador Principal</span>
                </div>
                
                <button className="logout-btn" style={{ color: '#1a1a1a', borderBottom: '1px solid #f1f3f5', borderRadius: '0', paddingBottom: '12px', marginBottom: '4px' }} onClick={handleEnablePush}>
                  <BellRing size={16} /> Activar Notificaciones
                </button>

                {!isStandalone && (
                  <button className="logout-btn" style={{ color: '#1a1a1a', borderBottom: '1px solid #f1f3f5', borderRadius: '0', paddingBottom: '12px', marginBottom: '4px' }} onClick={handleInstallApp}>
                    <Smartphone size={16} /> Instalar App
                  </button>
                )}

                <button className="logout-btn" onClick={handleLogout}>
                  <LogOut size={16} /> Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="admin-header">
        <div className="admin-title">
          <CreditCard size={32} color="var(--color-gold)" />
          <span>Transacciones</span>
        </div>

        <div className="admin-filters">
          <div className="filter-group">
            <label><Calendar size={16} /> Desde:</label>
            <input 
              type="date" 
              value={dateFrom} 
              onChange={(e) => setDateFrom(e.target.value)} 
            />
          </div>
          <div className="filter-group">
            <label><Calendar size={16} /> Hasta:</label>
            <input 
              type="date" 
              value={dateTo} 
              onChange={(e) => setDateTo(e.target.value)} 
            />
          </div>
          <div className="filters-actions-mobile">
            <button className="btn-apply" onClick={fetchOrders}>
              <Filter size={18} /> Aplicar
            </button>
            <button className="btn-refresh" onClick={fetchOrders} title="Actualizar">
              <RefreshCcw size={20} className={loading ? 'spinner' : ''} />
            </button>
          </div>
        </div>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-label">Total Pedidos</div>
          <div className="stat-split">
            <div className="split-item">
              <div className="split-value confirmed">{stats.confirmed}</div>
              <div className="split-label">Confirmados</div>
            </div>
            <div className="split-divider"></div>
            <div className="split-item">
              <div className="split-value pending">{stats.pendingPayment}</div>
              <div className="split-label">Pendientes</div>
            </div>
          </div>
        </div>
        <div className="stat-card stat-revenue">
          <div className="stat-label">Recaudado (USD)</div>
          <div className="stat-value">${stats.revenue}</div>
        </div>
        <div className="stat-card stat-pending">
          <div className="stat-label">Pendientes por Despacho</div>
          <div className="stat-value">{stats.pendingDispatch}</div>
        </div>
      </div>

      <div className="table-container">
        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>Cargando datos...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Estado</th>
                <th>Monto</th>
                <th>Paquete</th>
                <th>Comprador</th>
                <th>Correo / Teléfono</th>
                <th>Ubicación</th>
                <th>Vivienda / Torre / Apto</th>
                <th>Despacho</th>
                <th>Transportadora</th>
                <th># Guía</th>
                <th>Fecha y Hora</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '3rem' }}>No hay transacciones registradas</td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <span className={`status-badge ${order.estado_pago || 'pendiente'}`}>
                        {order.estado_pago || 'pendiente'}
                      </span>
                    </td>
                    <td className="col-monto">
                      ${order.precio_usd} USD
                      <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>~ ${order.precio_cop?.toLocaleString()} COP</div>
                      {order.precio_usd && order.precio_cop && (
                        <div style={{ fontSize: '0.65rem', opacity: 0.5, marginTop: '2px' }}>
                          (Tasa aplicada: 1 USD = ${Math.round(order.precio_cop / order.precio_usd).toLocaleString('es-CO')} COP)
                        </div>
                      )}
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{getPackageLabel(order.paquete)}</span>
                    </td>
                    <td className="col-comprador">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <User size={14} /> {order.nombre}
                      </div>
                    </td>
                    <td className="col-email">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Mail size={14} /> {order.email}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                        <Phone size={14} /> {order.telefono}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <MapPin size={14} /> {order.ciudad || 'N/A'}
                      </div>
                      <div style={{ fontSize: '0.85rem', marginTop: '4px' }}>{order.direccion || '-'}</div>
                    </td>
                    <td>
                      {order.paquete === 'digital' ? (
                        <div style={{ color: '#aaa', fontSize: '0.85rem' }}>N/A</div>
                      ) : (
                        <>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {order.tipo_vivienda === 'casa' ? <Home size={14} /> : <Building size={14} />}
                            {order.tipo_vivienda === 'casa' ? 'Casa' : (order.nombre_unidad || 'Unidad')}
                          </div>
                          {order.tipo_vivienda === 'unidad' && (
                            <div style={{ fontSize: '0.85rem', marginTop: '4px', opacity: 0.8 }}>
                              T: {order.piso} | Apto: {order.apartamento}
                            </div>
                          )}
                        </>
                      )}
                    </td>
                    <td>
                      {order.paquete === 'digital' ? (
                        <div style={{ textAlign: 'center', color: '#aaa', fontSize: '0.85rem' }}>N/A</div>
                      ) : (
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                          <input 
                            type="checkbox" 
                            checked={order.despachado || false} 
                            onChange={() => handleToggleDespacho(order.id, order.despachado)}
                            style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                          />
                        </div>
                      )}
                    </td>
                    <td>
                      {order.paquete === 'digital' ? (
                        <div style={{ textAlign: 'center', color: '#aaa', fontSize: '0.85rem' }}>N/A</div>
                      ) : (
                        <input 
                          type="text"
                          className="tracking-input"
                          placeholder="Ej: Coordinadora"
                          value={order.transportadora || ''}
                          disabled={order.despachado}
                          onChange={(e) => {
                            const val = e.target.value;
                            setOrders(prev => prev.map(o => o.id === order.id ? { ...o, transportadora: val } : o));
                          }}
                          onBlur={(e) => handleUpdateEnvio(order.id, order.numero_guia, e.target.value)}
                        />
                      )}
                    </td>
                    <td>
                      {order.paquete === 'digital' ? (
                        <div style={{ textAlign: 'center', color: '#aaa', fontSize: '0.85rem' }}>N/A</div>
                      ) : (
                        <input 
                          type="text"
                          className="tracking-input"
                          placeholder="Ej: 123456"
                          value={order.numero_guia || ''}
                          disabled={order.despachado}
                          onChange={(e) => {
                            const val = e.target.value;
                            setOrders(prev => prev.map(o => o.id === order.id ? { ...o, numero_guia: val } : o));
                          }}
                          onBlur={(e) => handleUpdateEnvio(order.id, e.target.value, order.transportadora)}
                        />
                      )}
                    </td>
                    <td style={{ fontSize: '0.85rem', opacity: 0.8 }}>
                      {formatDate(order.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Mobile Cards Container */}
      <div className="mobile-cards-container">
        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>Cargando datos...</div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', background: 'white', borderRadius: '12px' }}>No hay transacciones registradas</div>
        ) : (
          orders.map((order) => (
            <div className="mobile-order-card" key={order.id} onClick={() => setSelectedOrder(order)} style={{ cursor: 'pointer' }}>
              <div className="card-header-row">
                <span className={`status-badge ${order.estado_pago || 'pendiente'}`}>
                  {order.estado_pago || 'pendiente'}
                </span>
                <span className="card-date">{formatDate(order.created_at)}</span>
              </div>
              
              <div className="card-price-row">
                <div className="card-price-col">
                  <span className="card-price">${order.precio_usd} USD</span>
                  <span className="card-price-cop">~ ${order.precio_cop?.toLocaleString()} COP</span>
                  {order.precio_usd && order.precio_cop && (
                    <span style={{ fontSize: '0.65rem', opacity: 0.5, marginTop: '2px', display: 'block' }}>
                      (Tasa aplicada: 1 USD = ${Math.round(order.precio_cop / order.precio_usd).toLocaleString('es-CO')} COP)
                    </span>
                  )}
                </div>
                <span className="card-package">{getPackageLabel(order.paquete)}</span>
              </div>

              <div className="card-user-info">
                <div className="card-info-item" style={{ fontWeight: 600 }}>
                  <User size={16} /> {order.nombre}
                </div>
                <div className="card-contact-row">
                  <div className="card-info-item">
                    <Mail size={14} /> {order.email}
                  </div>
                  <div className="card-info-item">
                    <Phone size={14} /> {order.telefono}
                  </div>
                </div>
                <div className="card-info-item" style={{ alignItems: 'flex-start' }}>
                  <MapPin size={16} style={{ marginTop: '2px' }} /> 
                  <div>
                    {order.ciudad || 'N/A'} • 
                    {order.paquete === 'digital' ? (
                      ' Digital'
                    ) : order.tipo_vivienda === 'casa' ? (
                      <> <Home size={14} style={{ margin: '0 4px' }} /> Casa </>
                    ) : (
                      <> <Building size={14} style={{ margin: '0 4px' }} /> {order.nombre_unidad || 'Unidad'} </>
                    )}
                  </div>
                </div>
                {order.paquete !== 'digital' && order.tipo_vivienda === 'unidad' && (
                  <div className="card-info-item" style={{ marginLeft: '26px', fontSize: '0.8rem', color: '#888' }}>
                    T: {order.piso} | Apto: {order.apartamento}
                  </div>
                )}
              </div>

              <div className="card-dispatch-row" style={{ flexWrap: 'wrap', gap: '10px' }} onClick={e => e.stopPropagation()}>
                {order.paquete === 'digital' ? (
                  <span style={{ color: '#aaa', fontSize: '0.85rem', width: '100%' }}>N/A</span>
                ) : (
                  <>
                    <label className="dispatch-check-wrapper" style={{ width: '100%', marginBottom: '4px' }}>
                      <input 
                        type="checkbox" 
                        checked={order.despachado || false} 
                        onChange={() => handleToggleDespacho(order.id, order.despachado)}
                      />
                      DESPACHO
                    </label>
                    <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                      <input 
                        type="text"
                        className="tracking-input"
                        style={{ flex: 1, minWidth: 0 }}
                        placeholder="Transportadora"
                        value={order.transportadora || ''}
                        disabled={order.despachado}
                        onChange={(e) => {
                          const val = e.target.value;
                          setOrders(prev => prev.map(o => o.id === order.id ? { ...o, transportadora: val } : o));
                        }}
                        onBlur={(e) => handleUpdateEnvio(order.id, order.numero_guia, e.target.value)}
                      />
                      <input 
                        type="text"
                        className="tracking-input"
                        style={{ flex: 1, minWidth: 0 }}
                        placeholder="# Guía"
                        value={order.numero_guia || ''}
                        disabled={order.despachado}
                        onChange={(e) => {
                          const val = e.target.value;
                          setOrders(prev => prev.map(o => o.id === order.id ? { ...o, numero_guia: val } : o));
                        }}
                        onBlur={(e) => handleUpdateEnvio(order.id, e.target.value, order.transportadora)}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Mobile Order Modal */}
      {selectedOrder && (
        <div className="mobile-order-modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="mobile-order-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Detalles del Pedido</h3>
              <button className="admin-modal-close" onClick={() => setSelectedOrder(null)}>✕</button>
            </div>
            
            <div className="admin-modal-content">
              <div className="admin-modal-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className={`status-badge ${selectedOrder.estado_pago || 'pendiente'}`}>
                  {selectedOrder.estado_pago || 'pendiente'}
                </span>
                <span className="card-date">{formatDate(selectedOrder.created_at)}</span>
              </div>
              
              <div className="admin-modal-section">
                <h4>Paquete Adquirido</h4>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{getPackageLabel(selectedOrder.paquete)}</div>
                <div style={{ color: '#666', marginTop: '4px' }}>Monto: ${selectedOrder.precio_usd} USD (~ ${selectedOrder.precio_cop?.toLocaleString()} COP)</div>
              </div>
              
              <div className="admin-modal-section">
                <h4>Información del Cliente</h4>
                <div className="card-info-item"><User size={16}/> {selectedOrder.nombre}</div>
                <div className="card-info-item"><Mail size={16}/> {selectedOrder.email}</div>
                <div className="card-info-item"><Phone size={16}/> {selectedOrder.telefono}</div>
              </div>
              
              <div className="admin-modal-section">
                <h4>Dirección de Envío</h4>
                <div className="card-info-item"><MapPin size={16}/> {selectedOrder.ciudad || 'N/A'}</div>
                <div className="card-info-item" style={{ marginTop: '8px', color: '#111', fontWeight: 500 }}>{selectedOrder.direccion || '-'}</div>
                
                {selectedOrder.paquete !== 'digital' && (
                  <div className="card-info-item" style={{ marginTop: '8px' }}>
                    {selectedOrder.tipo_vivienda === 'casa' ? (
                      <><Home size={16}/> Casa</>
                    ) : (
                      <><Building size={16}/> {selectedOrder.nombre_unidad || 'Unidad'} (T: {selectedOrder.piso} | Apto: {selectedOrder.apartamento})</>
                    )}
                  </div>
                )}
              </div>
              
              {selectedOrder.paquete !== 'digital' && (
                <div className="admin-modal-section">
                  <h4>Despacho y Envío</h4>
                  <label className="dispatch-check-wrapper" style={{ marginBottom: '12px' }}>
                    <input 
                      type="checkbox" 
                      checked={selectedOrder.despachado || false} 
                      onChange={() => {
                        handleToggleDespacho(selectedOrder.id, selectedOrder.despachado);
                        setSelectedOrder(prev => ({ ...prev, despachado: !prev.despachado }));
                      }}
                    />
                    MARCAR COMO DESPACHADO
                  </label>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: '#666', marginBottom: '4px', display: 'block' }}>Transportadora</label>
                      <input 
                        type="text"
                        className="tracking-input"
                        style={{ width: '100%' }}
                        placeholder="Ej: Coordinadora"
                        value={selectedOrder.transportadora || ''}
                        disabled={selectedOrder.despachado}
                        onChange={(e) => {
                          const val = e.target.value;
                          setOrders(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, transportadora: val } : o));
                          setSelectedOrder(prev => ({ ...prev, transportadora: val }));
                        }}
                        onBlur={(e) => handleUpdateEnvio(selectedOrder.id, selectedOrder.numero_guia, e.target.value)}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', color: '#666', marginBottom: '4px', display: 'block' }}>Número de Guía</label>
                      <input 
                        type="text"
                        className="tracking-input"
                        style={{ width: '100%' }}
                        placeholder="Ej: 123456"
                        value={selectedOrder.numero_guia || ''}
                        disabled={selectedOrder.despachado}
                        onChange={(e) => {
                          const val = e.target.value;
                          setOrders(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, numero_guia: val } : o));
                          setSelectedOrder(prev => ({ ...prev, numero_guia: val }));
                        }}
                        onBlur={(e) => handleUpdateEnvio(selectedOrder.id, e.target.value, selectedOrder.transportadora)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <div className="mobile-bottom-nav">
        <button className="nav-item" onClick={handleGoHome}>
          <Home size={22} />
          <span>Inicio</span>
        </button>
        <button className="nav-item active">
          <CreditCard size={22} />
          <span>Transacciones</span>
        </button>
        <button className="nav-item" onClick={() => setShowDropdown(!showDropdown)}>
          <CircleUser size={22} />
          <span>Cuenta</span>
        </button>
      </div>
    </div>
  );
};

export default Admin;
