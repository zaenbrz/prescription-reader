import React, { useState, useRef } from 'react';
import { PrescriptionData } from '../types/interfaces';
import WebcamCapture from './WebcamCapture';

// Define the possible modes for the form
type FormMode = 'initial' | 'upload' | 'camera';

interface PrescriptionFormProps {
  onOcrResult: (data: PrescriptionData) => void;
}

const PrescriptionForm: React.FC<PrescriptionFormProps> = ({ onOcrResult }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeMode, setActiveMode] = useState<FormMode>('initial');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleImageCapture = (file: File) => {
    setImageFile(file);
    setActiveMode('upload');
  };

  const handleCameraClose = () => {
    setActiveMode('initial');
  };

  const resetForm = () => {
    setImageFile(null);
    setIsProcessing(false);
    setActiveMode('initial');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async () => {
    if (!imageFile) return;

    setIsProcessing(true);

    const formData = new FormData();
    formData.append('file', imageFile);

    try {
      const response = await fetch("http://localhost:8000/extract-prescription", {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.statusText}`);
      }

      const data = await response.json();

      const transformedData: PrescriptionData = {
        patientName: data["Patient Name"] || 'Unknown',
        medication: (data["Medications"] || []).map((med: any) => ({
          name: med.Name || '',
          dosage: [med.Dosage, med.Frequency, med.Duration].filter(Boolean).join(', '),
          suggestions: med["Name Suggestions"] || [],
        })),
        summary: data.Notes || data.Diagnosis || '',
      };

      onOcrResult(transformedData);
      resetForm();

    } catch (error) {
      console.error('❌ Error processing prescription:', error);
      alert('Failed to process prescription. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Conditional Rendering Logic ---

  if (activeMode === 'camera') {
    return <WebcamCapture onCapture={handleImageCapture} onClose={handleCameraClose} />;
  }

  return (
    <div className="prescription-form">
      {activeMode === 'initial' && (
        <>
          <h2 className="form-title">Select a Prescription Image</h2>
          <button className="option-button primary-button" onClick={() => setActiveMode('upload')}>
            Upload from Gallery
          </button>
          <button className="option-button secondary-button" onClick={() => setActiveMode('camera')}>
            Use Built-in Camera
          </button>
        </>
      )}

      {activeMode === 'upload' && (
        <>
          <h2 className="form-title">Upload Image</h2>
          <div className="input-group">
            <label htmlFor="file-upload" className="custom-file-upload">
              {imageFile ? imageFile.name : 'Choose File'}
            </label>
            <input
              id="file-upload"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              ref={fileInputRef}
              style={{ display: 'none' }}
            />
          </div>

          {imageFile && (
            <div className="file-preview-container">
              <p>Selected File: {imageFile.name}</p>
            </div>
          )}

          <div className="form-actions">
            <button
              className="submit-button"
              onClick={handleSubmit}
              disabled={!imageFile || isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Extract Details'}
            </button>
            <button className="cancel-button" onClick={() => setActiveMode('initial')}>
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default PrescriptionForm;
