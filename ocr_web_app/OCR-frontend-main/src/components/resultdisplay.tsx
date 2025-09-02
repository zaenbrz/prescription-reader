import React, { useState } from 'react'; // HIGHLIGHT: Added useState for dropdown functionality
import { PrescriptionData } from '../types/interfaces';
import '../App.css';

// The interface has been updated to include the 'onReset' prop.
interface ResultDisplayProps {
  data: PrescriptionData;
  onReset: () => void;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ data, onReset }) => {
  // HIGHLIGHT: Added state to manage the selected medication name in the dropdown
  const [editedMedications, setEditedMedications] = useState(data.medication);

  // HIGHLIGHT: Function to handle the dropdown change
  const handleMedicationNameChange = (event: React.ChangeEvent<HTMLSelectElement>, index: number) => {
    const newMedications = [...editedMedications];
    newMedications[index].name = event.target.value;
    setEditedMedications(newMedications);
  };

  return (
    <div className="result-display">
      <h2 className="result-title">Extraction Complete!</h2>

      <div className="result-section">
        <h3>Patient Name</h3>
        <p>{data.patientName}</p>
      </div>

      <div className="result-section">
        <h3>Medication</h3>
        <ul>
          {editedMedications.map((med, index) => ( // HIGHLIGHT: Using editedMedications state
            <li key={index} className="medication-item">
              {/* HIGHLIGHT: Replaced strong tag with a select dropdown */}
              <select
                value={med.name}
                onChange={(e) => handleMedicationNameChange(e, index)}
                className="medication-name-select"
              >
                <option value={med.name}>{med.name}</option>
                {med.suggestions && med.suggestions.map((suggestion, sIndex) => (
                  <option key={sIndex} value={suggestion}>
                    {suggestion}
                  </option>
                ))}
              </select>
              <p className="medication-details">{med.dosage}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="result-section">
        <h3>Summary</h3>
        <p>{data.summary}</p>
      </div>

      {/* The onReset function is now called when the button is clicked */}
      <button className="option-button primary-button" onClick={onReset}>
        Extract Another Prescription
      </button>
    </div>
  );
};

export default ResultDisplay;