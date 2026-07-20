import React from 'react';
import CTAButton from './CTAButton';
import './Hero.css';

const Hero = () => {
  return (
    <section className="hero">
      <div className="container hero-container">
        <div className="hero-content">
          <h1 className="hero-title">
            No todas las infidelidades empiezan con un beso. Algunas comienzan cuando dejamos de ser honestos con nosotros mismos.
          </h1>
          <p className="hero-description">
            Un libro que cambiará la forma en que entiendes el amor, la fidelidad y las relaciones humanas.
          </p>
          
          <CTAButton text="LO QUIERO" className="hero-cta" />
        </div>
        
        <div className="hero-image-wrapper">
          <div className="hero-glow"></div>
          <img 
            src="/Libro Somos infieles - Derecha.png" 
            alt="Libro Somos Infieles" 
            className="hero-image" 
          />
        </div>
      </div>
    </section>
  );
};

export default Hero;
