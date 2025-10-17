// src/components/Predictions/PredictionForm.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { predictionsAPI, patientsAPI, handleApiError } from '../../utils/api';
import { toast } from 'react-toastify';
import './Predictions.css';

const PredictionForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPatientId = searchParams.get('patientId');

  const [formData, setFormData] = useState({
    patientId: preselectedPatientId || '',
    modelType: '',
    inputData: {},
    notes: ''
  });

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  // Define models and their specific form fields
  const models = [
    { id: 'diabetes', name: 'Diabetes Risk Assessment' },
    { id: 'heart', name: 'Heart Disease Prediction' },
    { id: 'breast_cancer', name: 'Breast Cancer Risk Analysis' }
  ];

  // Define form fields for each model
  const modelFields = {
    diabetes: [
      { name: 'age', label: 'Age', type: 'number', required: true, min: 0, max: 120 },
      { name: 'gender', label: 'Gender', type: 'select', required: true, options: [
        { value: 'male', label: 'Male' },
        { value: 'female', label: 'Female' }
      ]},
      { name: 'bmi', label: 'BMI (kg/m²)', type: 'number', required: true, step: '0.1', min: 10, max: 50 },
      { name: 'glucose', label: 'Glucose Level (mg/dL)', type: 'number', required: true, min: 0, max: 500 },
      { name: 'bloodPressure', label: 'Blood Pressure (Systolic)', type: 'number', required: true, min: 70, max: 200 },
      { name: 'skinThickness', label: 'Skin Thickness (mm)', type: 'number', required: false, min: 0, max: 100 },
      { name: 'insulin', label: 'Insulin Level (μU/mL)', type: 'number', required: false, min: 0, max: 1000 },
      { name: 'diabetesPedigree', label: 'Diabetes Pedigree Function', type: 'number', required: false, step: '0.001', min: 0, max: 3 },
      { name: 'pregnancies', label: 'Number of Pregnancies (if applicable)', type: 'number', required: false, min: 0, max: 20 }
    ],
    heart: [
      { name: 'age', label: 'Age', type: 'number', required: true, min: 0, max: 120 },
      { name: 'sex', label: 'Sex', type: 'select', required: true, options: [
        { value: '1', label: 'Male' },
        { value: '0', label: 'Female' }
      ]},
      { name: 'chestPainType', label: 'Chest Pain Type', type: 'select', required: true, options: [
        { value: '0', label: 'Typical Angina' },
        { value: '1', label: 'Atypical Angina' },
        { value: '2', label: 'Non-Anginal Pain' },
        { value: '3', label: 'Asymptomatic' }
      ]},
      { name: 'restingBP', label: 'Resting Blood Pressure (mmHg)', type: 'number', required: true, min: 70, max: 250 },
      { name: 'cholesterol', label: 'Cholesterol (mg/dL)', type: 'number', required: true, min: 100, max: 600 },
      { name: 'fastingBS', label: 'Fasting Blood Sugar > 120 mg/dL', type: 'select', required: true, options: [
        { value: '0', label: 'No' },
        { value: '1', label: 'Yes' }
      ]},
      { name: 'restingECG', label: 'Resting ECG Results', type: 'select', required: true, options: [
        { value: '0', label: 'Normal' },
        { value: '1', label: 'ST-T Wave Abnormality' },
        { value: '2', label: 'Left Ventricular Hypertrophy' }
      ]},
      { name: 'maxHR', label: 'Maximum Heart Rate Achieved', type: 'number', required: true, min: 60, max: 220 },
      { name: 'exerciseAngina', label: 'Exercise Induced Angina', type: 'select', required: true, options: [
        { value: '0', label: 'No' },
        { value: '1', label: 'Yes' }
      ]},
      { name: 'oldpeak', label: 'ST Depression (Oldpeak)', type: 'number', required: true, step: '0.1', min: -3, max: 7 },
      { name: 'stSlope', label: 'ST Slope', type: 'select', required: true, options: [
        { value: '0', label: 'Upsloping' },
        { value: '1', label: 'Flat' },
        { value: '2', label: 'Downsloping' }
        
      ]},
       {name: 'ca', label: 'Number of Major Vessels (0-3)', type: 'number', required: true, min: 0, max: 3 },
       { name: 'thal', label: 'Thalassemia', type: 'select', required: true, options: [
        { value: '0', label: 'Normal' },
        { value: '1', label: 'Fixed Defect' },
        { value: '2', label: 'Reversible Defect' },
        { value: '3', label: 'Unknown/Other' }
       ]} 
      
    ],
    // Breast Cancer Prediction Form - Tumor Measurement Features
breast_cancer: [
  // MEAN VALUES
  { 
    name: 'radius_mean', 
    label: 'Radius Mean (mean of distances from center to points on perimeter)', 
    type: 'number', 
    required: true, 
    step: '0.01',
    min: 6,
    max: 30,
    placeholder: 'e.g., 14.13'
  },
  { 
    name: 'texture_mean', 
    label: 'Texture Mean (standard deviation of gray-scale values)', 
    type: 'number', 
    required: true, 
    step: '0.01',
    min: 9,
    max: 40,
    placeholder: 'e.g., 19.26'
  },
  { 
    name: 'perimeter_mean', 
    label: 'Perimeter Mean', 
    type: 'number', 
    required: true, 
    step: '0.01',
    min: 40,
    max: 200,
    placeholder: 'e.g., 91.97'
  },
  { 
    name: 'area_mean', 
    label: 'Area Mean', 
    type: 'number', 
    required: true, 
    step: '0.1',
    min: 140,
    max: 2500,
    placeholder: 'e.g., 654.9'
  },
  { 
    name: 'smoothness_mean', 
    label: 'Smoothness Mean (local variation in radius lengths)', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0.05,
    max: 0.17,
    placeholder: 'e.g., 0.0964'
  },
  { 
    name: 'compactness_mean', 
    label: 'Compactness Mean (perimeter² / area - 1.0)', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0.01,
    max: 0.35,
    placeholder: 'e.g., 0.1043'
  },
  { 
    name: 'concavity_mean', 
    label: 'Concavity Mean (severity of concave portions of contour)', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0,
    max: 0.43,
    placeholder: 'e.g., 0.0888'
  },
  { 
    name: 'concave_points_mean', 
    label: 'Concave Points Mean (number of concave portions of contour)', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0,
    max: 0.21,
    placeholder: 'e.g., 0.0489'
  },
  { 
    name: 'symmetry_mean', 
    label: 'Symmetry Mean', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0.1,
    max: 0.31,
    placeholder: 'e.g., 0.1812'
  },
  { 
    name: 'fractal_dimension_mean', 
    label: 'Fractal Dimension Mean ("coastline approximation" - 1)', 
    type: 'number', 
    required: true, 
    step: '0.00001',
    min: 0.04,
    max: 0.1,
    placeholder: 'e.g., 0.0629'
  },

  // STANDARD ERROR VALUES
  { 
    name: 'radius_se', 
    label: 'Radius SE (standard error)', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0.1,
    max: 3,
    placeholder: 'e.g., 0.4052'
  },
  { 
    name: 'texture_se', 
    label: 'Texture SE (standard error)', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0.3,
    max: 5,
    placeholder: 'e.g., 1.217'
  },
  { 
    name: 'perimeter_se', 
    label: 'Perimeter SE (standard error)', 
    type: 'number', 
    required: true, 
    step: '0.01',
    min: 0.7,
    max: 22,
    placeholder: 'e.g., 2.866'
  },
  { 
    name: 'area_se', 
    label: 'Area SE (standard error)', 
    type: 'number', 
    required: true, 
    step: '0.1',
    min: 6,
    max: 550,
    placeholder: 'e.g., 40.34'
  },
  { 
    name: 'smoothness_se', 
    label: 'Smoothness SE (standard error)', 
    type: 'number', 
    required: true, 
    step: '0.00001',
    min: 0.001,
    max: 0.032,
    placeholder: 'e.g., 0.007041'
  },
  { 
    name: 'compactness_se', 
    label: 'Compactness SE (standard error)', 
    type: 'number', 
    required: true, 
    step: '0.00001',
    min: 0.002,
    max: 0.14,
    placeholder: 'e.g., 0.02548'
  },
  { 
    name: 'concavity_se', 
    label: 'Concavity SE (standard error)', 
    type: 'number', 
    required: true, 
    step: '0.00001',
    min: 0,
    max: 0.4,
    placeholder: 'e.g., 0.03195'
  },
  { 
    name: 'concave_points_se', 
    label: 'Concave Points SE (standard error)', 
    type: 'number', 
    required: true, 
    step: '0.000001',
    min: 0,
    max: 0.053,
    placeholder: 'e.g., 0.01174'
  },
  { 
    name: 'symmetry_se', 
    label: 'Symmetry SE (standard error)', 
    type: 'number', 
    required: true, 
    step: '0.00001',
    min: 0.007,
    max: 0.08,
    placeholder: 'e.g., 0.02054'
  },
  { 
    name: 'fractal_dimension_se', 
    label: 'Fractal Dimension SE (standard error)', 
    type: 'number', 
    required: true, 
    step: '0.000001',
    min: 0.0008,
    max: 0.03,
    placeholder: 'e.g., 0.004571'
  },

  // WORST VALUES (largest/worst)
  { 
    name: 'radius_worst', 
    label: 'Radius Worst (largest mean value)', 
    type: 'number', 
    required: true, 
    step: '0.01',
    min: 7,
    max: 37,
    placeholder: 'e.g., 16.27'
  },
  { 
    name: 'texture_worst', 
    label: 'Texture Worst (largest mean value)', 
    type: 'number', 
    required: true, 
    step: '0.01',
    min: 12,
    max: 50,
    placeholder: 'e.g., 25.68'
  },
  { 
    name: 'perimeter_worst', 
    label: 'Perimeter Worst (largest mean value)', 
    type: 'number', 
    required: true, 
    step: '0.01',
    min: 50,
    max: 252,
    placeholder: 'e.g., 107.3'
  },
  { 
    name: 'area_worst', 
    label: 'Area Worst (largest mean value)', 
    type: 'number', 
    required: true, 
    step: '0.1',
    min: 185,
    max: 4255,
    placeholder: 'e.g., 880.2'
  },
  { 
    name: 'smoothness_worst', 
    label: 'Smoothness Worst (largest mean value)', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0.07,
    max: 0.23,
    placeholder: 'e.g., 0.1320'
  },
  { 
    name: 'compactness_worst', 
    label: 'Compactness Worst (largest mean value)', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0.02,
    max: 1.06,
    placeholder: 'e.g., 0.2544'
  },
  { 
    name: 'concavity_worst', 
    label: 'Concavity Worst (largest mean value)', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0,
    max: 1.25,
    placeholder: 'e.g., 0.2741'
  },
  { 
    name: 'concave_points_worst', 
    label: 'Concave Points Worst (largest mean value)', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0,
    max: 0.29,
    placeholder: 'e.g., 0.1141'
  },
  { 
    name: 'symmetry_worst', 
    label: 'Symmetry Worst (largest mean value)', 
    type: 'number', 
    required: true, 
    step: '0.0001',
    min: 0.15,
    max: 0.66,
    placeholder: 'e.g., 0.2900'
  },
  { 
    name: 'fractal_dimension_worst', 
    label: 'Fractal Dimension Worst (largest mean value)', 
    type: 'number', 
    required: true, 
    step: '0.00001',
    min: 0.055,
    max: 0.21,
    placeholder: 'e.g., 0.08376'
  }
]
  };

  // ML model API endpoints
  const modelEndpoints = {
    diabetes: '/api/ml/predict/diabetes',
    heart: '/api/ml/predict/heart',
    breast_cancer: '/api/ml/predict/breast-cancer'
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (preselectedPatientId) {
      fetchPatientData(preselectedPatientId);
    }
  }, [preselectedPatientId]);

  // Reset form data when model changes
  useEffect(() => {
    if (formData.modelType) {
      const fields = modelFields[formData.modelType] || [];
      const initialInputData = {};
      
      fields.forEach(field => {
        initialInputData[field.name] = '';
      });

      setFormData(prev => ({
        ...prev,
        inputData: initialInputData
      }));

      // Auto-populate patient data if available
      if (formData.patientId) {
        fetchPatientData(formData.patientId);
      }
    }
  }, [formData.modelType]);

  const fetchInitialData = async () => {
    try {
      setLoadingData(true);
      const patientsResponse = await patientsAPI.getAll(1, 100);
      setPatients(patientsResponse.data.patients || []);
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setLoadingData(false);
    }
  };

  const fetchPatientData = async (patientId) => {
    try {
      const response = await patientsAPI.getById(patientId);
      const patient = response.data;
      
      // Auto-populate common fields if they exist in the current model
      const currentFields = modelFields[formData.modelType] || [];
      const updatedInputData = { ...formData.inputData };

      currentFields.forEach(field => {
        if (field.name === 'age') {
          updatedInputData.age = calculateAge(patient.dateOfBirth).toString();
        } else if (field.name === 'gender' || field.name === 'sex') {
          if (field.name === 'sex') {
            // Convert gender to sex (1 for male, 0 for female)
            updatedInputData.sex = patient.gender === 'male' ? '1' : '0';
          } else {
            updatedInputData.gender = patient.gender;
          }
        }
      });

      setFormData(prev => ({
        ...prev,
        inputData: updatedInputData
      }));
    } catch (error) {
      console.error('Error fetching patient data:', error);
    }
  };

  const calculateAge = (dateOfBirth) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleInputDataChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      inputData: {
        ...prev.inputData,
        [name]: value
      }
    }));
  };

  const handlePatientChange = (e) => {
    const patientId = e.target.value;
    setFormData(prev => ({ ...prev, patientId }));
    
    if (patientId && formData.modelType) {
      fetchPatientData(patientId);
    }
  };

  


  const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!formData.patientId || !formData.modelType) {
    toast.error('Please select a patient and model');
    return;
  }

  // Validate required fields
  const currentFields = modelFields[formData.modelType] || [];
  const missingFields = currentFields.filter(field =>
    field.required && (!formData.inputData[field.name] || formData.inputData[field.name] === '')
  );

  if (missingFields.length > 0) {
    toast.error(`Please fill in required fields: ${missingFields.map(f => f.label).join(', ')}`);
    return;
  }

  setLoading(true);

  try {
    toast.info('Submitting prediction request...');

    const predictionData = {
      patientId: formData.patientId,
      modelType: formData.modelType,
      inputData: formData.inputData,
      notes: formData.notes
    };

    const response = await predictionsAPI.create(predictionData);
    toast.success(`${formData.modelType} prediction created successfully`);
    navigate('/predictions');
  } catch (error) {
    toast.error(handleApiError(error));
  } finally {
    setLoading(false);
  }
};


  const renderFormFields = () => {
    const fields = modelFields[formData.modelType];
    if (!fields) return null;

    return (
      <div className="form-section">
        <h3>{models.find(m => m.id === formData.modelType)?.name} Parameters</h3>
        <div className="dynamic-fields">
          {fields.map((field) => (
            <div key={field.name} className="form-group">
              <label htmlFor={field.name}>
                {field.label}
                {field.required && <span className="required">*</span>}
              </label>
              
              {field.type === 'select' ? (
                <select
                  id={field.name}
                  name={field.name}
                  value={formData.inputData[field.name] || ''}
                  onChange={handleInputDataChange}
                  required={field.required}
                >
                  <option value="">Select {field.label}</option>
                  {field.options?.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  id={field.name}
                  name={field.name}
                  value={formData.inputData[field.name] || ''}
                  onChange={handleInputDataChange}
                  required={field.required}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  placeholder={field.placeholder}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loadingData) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading prediction form...</p>
      </div>
    );
  }

  return (
    <div className="prediction-form-page">
      <div className="page-header">
        <h1>New Medical Prediction</h1>
        <p>Select a patient and prediction model to generate AI-powered medical predictions</p>
      </div>

      <form onSubmit={handleSubmit} className="prediction-form">
        <div className="form-section">
          <h3>Patient & Model Selection</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="patientId">Select Patient *</label>
              <select
                id="patientId"
                name="patientId"
                value={formData.patientId}
                onChange={handlePatientChange}
                required
              >
                <option value="">Choose a patient</option>
                {patients.map(patient => (
                  <option key={patient._id} value={patient._id}>
                    {patient.firstName} {patient.lastName} ({patient.patientId})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="modelType">Prediction Model *</label>
              <select
                id="modelType"
                name="modelType"
                value={formData.modelType}
                onChange={handleInputChange}
                required
              >
                <option value="">Choose a model</option>
                {models.map(model => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {formData.modelType && renderFormFields()}

        <div className="form-section">
          <h3>Additional Notes</h3>
          <div className="form-group">
            <label htmlFor="notes">Clinical Notes</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows="4"
              placeholder="Enter any additional clinical observations or notes..."
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/predictions')}
            className="btn btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !formData.modelType}
          >
            {loading ? 'Generating Prediction...' : 'Generate Prediction'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PredictionForm;