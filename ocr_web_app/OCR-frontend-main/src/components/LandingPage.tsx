import React from 'react';
import '../App.css';
import doctorImage from '../assets/doctor.png';

interface LandingPageProps {
  onStart: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="landing-page-container full-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-text-content">
            <p className="welcome-message">Welcome To,</p>
            <h1 className="site-name">HealthBridge</h1>
            <h2 className="product-headline">Prescription OCR</h2>
            <p className="product-tagline">
              Quickly and accurately digitize your prescription details with our smart app.
            </p>
          </div>
          <div className="hero-button-image-container">
            <button className="landing-button" onClick={onStart}>
              Scan Now
            </button>
            <img src={doctorImage} alt="Cute cartoon doctor" className="landing-doctor-image" />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <h2 className="section-title"> Getting Started</h2>
        <div className="steps-container">
          <div className="step-card">
            <span className="step-number">1</span>
            <h3>Snap a Photo</h3>
            <p>Use your camera or upload an image of your prescription.</p>
          </div>
          <div className="step-card">
            <span className="step-number">2</span>
            <h3>Get Instant Results</h3>
            <p>Our model extracts medication names and dosages for you.</p>
          </div>
         
        </div>
      </section>

      {/* Features Section - Updated */}
      <section className="features-section">
        <h2 className="section-title">Why HealthBridge?</h2>
        <ul className="features-list">
          <li>
            <span className="feature-icon">⚡</span>
            <h4>Instant & Smart</h4>
            <p>Our advanced OCR technology gives you immediate, intelligent results.</p>
          </li>
          <li>
            <span className="feature-icon">🛡️</span>
            <h4>Your Data, Your Privacy</h4>
            <p>We process your data securely on your device, ensuring complete confidentiality.</p>
          </li>
         
        </ul>
      </section>

     
    </div>
  );
};

export default LandingPage;