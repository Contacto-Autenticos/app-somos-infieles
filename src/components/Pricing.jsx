import React, { useState } from 'react';
import CTAButton from './CTAButton';
import './Pricing.css';
import { BookOpen, Sparkles, Headphones, FileText } from 'lucide-react';

const CheckIcon = ({ size = 20, color = 'var(--color-gold)' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const CrossIcon = ({ size = 20, color = '#aaa' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, opacity: 0.5 }}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

import CheckoutModal from './CheckoutModal';

const Pricing = () => {
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: 'digital' // 'digital', 'physical', 'vip'
  });

  const openModal = (type) => {
    setModalConfig({ isOpen: true, type });
  };

  const closeModal = () => {
    setModalConfig({ ...modalConfig, isOpen: false });
  };

  const cutoffDate = new Date('2026-07-20T00:00:00-05:00').getTime();
  const now = Date.now();
  const activePrices = now < cutoffDate 
    ? { digital: 15, physical: 20, vip: 22 } 
    : { digital: 19, physical: 29, vip: 34 };

  return (
    <section id="pricing" className="pricing-section section-padding">
      <div className="container">
        <div className="pricing-header">
          <div className="launch-badge">🔥 PRECIO DE LANZAMIENTO – SOLO POR TIEMPO LIMITADO</div>
          <h2 className="pricing-title">
            Elige tu <span className="text-gold">Experiencia</span>
          </h2>
          <p className="pricing-subtitle">
            Aprovecha nuestros precios especiales de lanzamiento. Una vez terminada la preventa, el libro volverá a su precio original.
          </p>
          
          <div className="scarcity-container">
            <p className="scarcity-text">🔥 87% de las copias en preventa vendidas</p>
            <div className="scarcity-bar">
              <div className="scarcity-progress" style={{ width: '87%' }}></div>
            </div>
          </div>
        </div>

        <div className="pricing-cards">
          
          {/* Plan Básico */}
          <div className="pricing-card basic">
            <h3 className="plan-name">Solo Digital</h3>
            <p className="plan-desc">Acceso inmediato a la verdad desde cualquier dispositivo.</p>
            <div className="plan-price-container">
              <span className="original-price">$39 USD</span>
              <div className="plan-price">
                <span className="currency">$</span>
                <span className="amount">{activePrices.digital}</span>
                <span className="period">USD</span>
              </div>
            </div>
            
            <ul className="plan-features">
              <li><CheckIcon /> Libro Digital (PDF)</li>
              <li className="disabled"><CrossIcon /> Audiolibro Completo</li>
              <li className="disabled"><CrossIcon /> Libro Físico (Tapa Blanda)</li>
              <li className="disabled"><CrossIcon /> Envío a Domicilio</li>
            </ul>
            
            <CTAButton 
              text="Elegir Digital" 
              className="pricing-cta" 
              onClick={() => openModal('digital')}
            />
          </div>

          {/* Plan VIP (Best Seller) - MOVED TO MIDDLE */}
          <div className="pricing-card vip">
            <div className="popular-badge">MÁS RECOMENDADO</div>
            <h3 className="plan-name text-gold">Experiencia VIP</h3>
            <p className="plan-desc" style={{ color: 'var(--color-darker)' }}>
              La colección completa para una transformación profunda y discreta.
            </p>
            <div className="last-units-badge">¡SOLO QUEDAN 14 COPIAS FÍSICAS!</div>
            <div className="plan-price-container">
              <span className="original-price" style={{ color: 'rgba(0,0,0,0.4)' }}>$100 USD</span>
              <div className="plan-price">
                <span className="currency">$</span>
                <span className="amount">{activePrices.vip}</span>
                <span className="period">USD</span>
              </div>
            </div>
            
            <ul className="plan-features">
              <li style={{ alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ marginRight: '10px', marginTop: '2px' }}><BookOpen size={20} color="#2563eb" /></span> 
                <span><strong>Lee &rarr;</strong> Libro físico.</span>
              </li>
              <li style={{ alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ marginRight: '10px', marginTop: '2px' }}><Sparkles size={20} color="#d4af37" /></span> 
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span><strong>Reflexiona &rarr;</strong> El Espejo Interior.</span>
                  <ul style={{ listStyleType: 'none', paddingLeft: 0, marginTop: '8px', fontSize: '0.85em', color: 'var(--color-darker)', lineHeight: '1.4' }}>
                    <li>✔ Más de 30 páginas de ejercicios.</li>
                    <li>✔ Preguntas de reflexión.</li>
                    <li>✔ Espacios para escribir.</li>
                    <li>✔ Plan de acción.</li>
                    <li>✔ Diseñado para leer junto al libro.</li>
                  </ul>
                </div>
              </li>
              <li style={{ alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ marginRight: '10px', marginTop: '2px' }}><Headphones size={20} color="#4b5563" /></span> 
                <span><strong>Revive &rarr;</strong> Audiolibro.</span>
              </li>
              <li style={{ alignItems: 'flex-start' }}>
                <span style={{ marginRight: '10px', marginTop: '2px' }}><FileText size={20} color="#6366f1" /></span> 
                <span><strong>Consulta &rarr;</strong> Libro versión digital PDF.</span>
              </li>
            </ul>
            
            <CTAButton 
              text="Quiero Todo + Bonus" 
              className="pricing-cta" 
              darkNote={true} 
              onClick={() => openModal('vip')}
            />
          </div>

          {/* Plan Estándar (Físico) - MOVED TO RIGHT */}
          <div className="pricing-card standard">
            <h3 className="plan-name">Solo Físico</h3>
            <p className="plan-desc">Para los puristas del papel que aman el olor a libro nuevo.</p>
            <div className="last-units-badge">¡SOLO QUEDAN 14 COPIAS FÍSICAS!</div>
            <div className="plan-price-container">
              <span className="original-price">$60 USD</span>
              <div className="plan-price">
                <span className="currency">$</span>
                <span className="amount">{activePrices.physical}</span>
                <span className="period">USD</span>
              </div>
            </div>
            
            <ul className="plan-features">
              <li className="disabled"><CrossIcon /> Libro Digital (PDF)</li>
              <li className="disabled"><CrossIcon /> Audiolibro Completo</li>
              <li><CheckIcon /> Libro Físico (Tapa Blanda)</li>
              <li><CheckIcon /> Envío a Domicilio*</li>
            </ul>
            
            <CTAButton 
              text="Elegir Físico" 
              className="pricing-cta" 
              onClick={() => openModal('physical')}
            />
          </div>

        </div>
        <p className="pricing-disclaimer">* Los costos de envío pueden variar dependiendo de tu país o ciudad de destino.</p>
      </div>

      <CheckoutModal 
        isOpen={modalConfig.isOpen} 
        onClose={closeModal} 
        packageType={modalConfig.type} 
      />
    </section>
  );
};

export default Pricing;
