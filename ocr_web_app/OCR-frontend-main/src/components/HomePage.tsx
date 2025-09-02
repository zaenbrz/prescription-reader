import React from 'react';
import '../App.css';
import doctorImage from '../assets/doctor.png';

interface HomePageProps {
  onStart: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ onStart }) => {
  return (
    <div className="landing-page-container">
      <div className="landing-text-content">
        <h1 className="landing-headline">Prescription OCR</h1>
        <p className="landing-tagline">
          Effortlessly digitize your medication details with a quick scan.
        </p>
      </div>
      <img src={doctorImage} alt="Cute cartoon doctor" className="landing-doctor-image" />
      <button className="landing-button" onClick={onStart}>
        Start Scan
      </button>
    </div>
  );
};

export default HomePage;