// src/types/interfaces.ts

export interface MedicationItem {
  name: string;
  dosage: string;
  suggestions: string[]; 
}

export interface PrescriptionData {
  patientName: string;
  medication: MedicationItem[];
  summary: string;
}