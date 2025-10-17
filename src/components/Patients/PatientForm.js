// src/components/Patients/PatientForm.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { patientsAPI, handleApiError } from '../../utils/api';
import { toast } from 'react-toastify';
import './Patients.css';

const PatientForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    contactInfo: {
      phone: '',
      email: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      }
    },
    medicalHistory: {
      allergies: [],
      currentMedications: [],
      pastDiseases: [],
      familyHistory: []
    }
  });

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      fetchPatient();
    }
  }, [id, isEdit]);

  const fetchPatient = async () => {
    try {
      setInitialLoading(true);
      const response = await patientsAPI.getById(id);
      const patient = response.data;
      
      setFormData({
        firstName: patient.firstName || '',
        lastName: patient.lastName || '',
        dateOfBirth: patient.dateOfBirth ? patient.dateOfBirth.split('T')[0] : '',
        gender: patient.gender || '',
        contactInfo: {
          phone: patient.contactInfo?.phone || '',
          email: patient.contactInfo?.email || '',
          address: {
            street: patient.contactInfo?.address?.street || '',
            city: patient.contactInfo?.address?.city || '',
            state: patient.contactInfo?.address?.state || '',
            zipCode: patient.contactInfo?.address?.zipCode || '',
            country: patient.contactInfo?.address?.country || ''
          }
        },
        medicalHistory: {
          allergies: patient.medicalHistory?.allergies || [],
          currentMedications: patient.medicalHistory?.currentMedications || [],
          pastDiseases: patient.medicalHistory?.pastDiseases || [],
          familyHistory: patient.medicalHistory?.familyHistory || []
        }
      });
    } catch (error) {
      toast.error(handleApiError(error));
      navigate('/patients');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const keys = name.split('.');
      setFormData(prev => {
        const updated = { ...prev };
        let current = updated;
        
        for (let i = 0; i < keys.length - 1; i++) {
          current[keys[i]] = { ...current[keys[i]] };
          current = current[keys[i]];
        }
        
        current[keys[keys.length - 1]] = value;
        return updated;
      });
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleArrayChange = (arrayPath, index, value) => {
    setFormData(prev => {
      const updated = { ...prev };
      const keys = arrayPath.split('.');
      let current = updated;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      
      const arrayName = keys[keys.length - 1];
      current[arrayName] = [...current[arrayName]];
      current[arrayName][index] = value;
      
      return updated;
    });
  };

  const addArrayItem = (arrayPath) => {
    setFormData(prev => {
      const updated = { ...prev };
      const keys = arrayPath.split('.');
      let current = updated;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      
      const arrayName = keys[keys.length - 1];
      current[arrayName] = [...current[arrayName], ''];
      
      return updated;
    });
  };

  const removeArrayItem = (arrayPath, index) => {
    setFormData(prev => {
      const updated = { ...prev };
      const keys = arrayPath.split('.');
      let current = updated;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      
      const arrayName = keys[keys.length - 1];
      current[arrayName] = current[arrayName].filter((_, i) => i !== index);
      
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEdit) {
        await patientsAPI.update(id, formData);
        toast.success('Patient updated successfully');
      } else {
        await patientsAPI.create(formData);
        toast.success('Patient created successfully');
      }
      navigate('/patients');
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading patient data...</p>
      </div>
    );
  }

  const renderArrayField = (label, arrayPath, placeholder) => {
    const keys = arrayPath.split('.');
    let array = formData;
    for (const key of keys) {
      array = array[key];
    }

    return (
      <div className="array-field">
        <label>{label}</label>
        {array.map((item, index) => (
          <div key={index} className="array-item">
            <input
              type="text"
              value={item}
              onChange={(e) => handleArrayChange(arrayPath, index, e.target.value)}
              placeholder={placeholder}
            />
            <button
              type="button"
              onClick={() => removeArrayItem(arrayPath, index)}
              className="btn btn-small btn-danger"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayItem(arrayPath)}
          className="btn btn-small btn-outline"
        >
          Add {label.slice(0, -1)}
        </button>
      </div>
    );
  };

  return (
    <div className="patient-form-page">
      <div className="page-header">
        <h1>{isEdit ? 'Edit Patient' : 'Add New Patient'}</h1>
        <p>
          {isEdit 
            ? 'Update patient information and medical history' 
            : 'Enter patient details to create a new record'
          }
        </p>
      </div>

      <form onSubmit={handleSubmit} className="patient-form">
        <div className="form-section">
          <h3>Personal Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">First Name *</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                required
                maxLength="50"
              />
            </div>

            <div className="form-group">
              <label htmlFor="lastName">Last Name *</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                required
                maxLength="50"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dateOfBirth">Date of Birth *</label>
              <input
                type="date"
                id="dateOfBirth"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="gender">Gender *</label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Contact Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="contactInfo.phone"
                value={formData.contactInfo.phone}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="contactInfo.email"
                value={formData.contactInfo.email}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="street">Street Address</label>
            <input
              type="text"
              id="street"
              name="contactInfo.address.street"
              value={formData.contactInfo.address.street}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                type="text"
                id="city"
                name="contactInfo.address.city"
                value={formData.contactInfo.address.city}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="state">State</label>
              <input
                type="text"
                id="state"
                name="contactInfo.address.state"
                value={formData.contactInfo.address.state}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="zipCode">ZIP Code</label>
              <input
                type="text"
                id="zipCode"
                name="contactInfo.address.zipCode"
                value={formData.contactInfo.address.zipCode}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </div>

        {/*<div className="form-section">
          <h3>Medical History</h3>
          
          {renderArrayField('Allergies', 'medicalHistory.allergies', 'Enter allergy')}
          {renderArrayField('Current Medications', 'medicalHistory.currentMedications', 'Enter medication')}
          {renderArrayField('Past Diseases', 'medicalHistory.pastDiseases', 'Enter disease')}
          {renderArrayField('Family History', 'medicalHistory.familyHistory', 'Enter family medical history')}
        </div> */}

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/patients')}
            className="btn btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading 
              ? (isEdit ? 'Updating...' : 'Creating...') 
              : (isEdit ? 'Update Patient' : 'Create Patient')
            }
          </button>
        </div>
      </form>
    </div>
  );
};

export default PatientForm;