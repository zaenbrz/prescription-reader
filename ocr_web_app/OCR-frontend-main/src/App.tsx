import React, { useState } from 'react';
import './App.css';
import LandingPage from './components/LandingPage';
import Homepage from './components/HomePage'; // Your original, simple landing page
import PrescriptionForm from './components/prescription-form';
import ResultDisplay from './components/resultdisplay';
import { PrescriptionData } from './types/interfaces';

function App() {
  const [currentPage, setCurrentPage] = useState<'landing' | 'home' | 'form' | 'result'>('landing');
  const [ocrResult, setOcrResult] = useState<PrescriptionData | null>(null);

  const handleStart = () => {
    setCurrentPage('form');
  };

  const handleOcrResult = (data: PrescriptionData) => {
    setOcrResult(data);
    setCurrentPage('result');
  };

  const handleReset = () => {
    setCurrentPage('form');
    setOcrResult(null);
  };

  const renderContent = () => {
    if (currentPage === 'landing') {
      return <LandingPage onStart={() => setCurrentPage('home')} />;
    } else if (currentPage === 'home') {
      return <Homepage onStart={handleStart} />;
    } else if (currentPage === 'form') {
      return <PrescriptionForm onOcrResult={handleOcrResult} />;
    } else if (currentPage === 'result' && ocrResult) {
      return <ResultDisplay data={ocrResult} onReset={handleReset} />;
    }
  };

  return (
    <div className="app-container">
      <header className="app-header" onClick={() => setCurrentPage('landing')}>
        <h1>Prescription OCR</h1>
      </header>
      <main className="app-main">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;