// src/components/Patients/PatientDetails.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { patientsAPI, handleApiError } from '../../utils/api';
import { toast } from 'react-toastify';
import './Patients.css';

const PatientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const fetchPatient = async () => {
    try {
      setLoading(true);
      const response = await patientsAPI.getById(id);
      setPatient(response.data);
    } catch (error) {
      toast.error(handleApiError(error));
      navigate('/patients');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${patient.firstName} ${patient.lastName}?`)) {
      try {
        await patientsAPI.delete(id);
        toast.success('Patient deleted successfully');
        navigate('/patients');
      } catch (error) {
        toast.error(handleApiError(error));
      }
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

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading patient details...</p>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="empty-state">
        <h3>Patient not found</h3>
        <p>The patient you're looking for doesn't exist.</p>
        <Link to="/patients" className="btn btn-primary">
          Back to Patients
        </Link>
      </div>
    );
  }

  return (
    <div className="patient-details-page">
      <div className="patient-header">
        <div className="patient-title">
          <h1>{patient.firstName} {patient.lastName}</h1>
          <div className="patient-meta">
            <span>ID: {patient.patientId}</span>
            <span>Age: {calculateAge(patient.dateOfBirth)} years</span>
            <span>Gender: {patient.gender}</span>
            <span>Added: {new Date(patient.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        <div className="patient-actions">
          <Link
            to={`/patients/${patient._id}/edit`}
            className="btn btn-outline"
          >
            ✏️ Edit Patient
          </Link>
          <Link
            to={`/predictions/new?patientId=${patient._id}`}
            className="btn btn-primary"
          >
            🔮 New Prediction
          </Link>
          <button
            onClick={handleDelete}
            className="btn btn-danger"
          >
            🗑️ Delete
          </button>
        </div>
      </div>

      <div className="details-grid">
        <div className="main-details">
          <div className="details-section">
            <h3 className="section-title">Personal Information</h3>
            <div className="section-content">
              <div className="info-item">
                <span className="info-label">Full Name</span>
                <span className="info-value">{patient.firstName} {patient.lastName}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Patient ID</span>
                <span className="info-value">{patient.patientId}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Date of Birth</span>
                <span className="info-value">
                  {new Date(patient.dateOfBirth).toLocaleDateString()}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Age</span>
                <span className="info-value">{calculateAge(patient.dateOfBirth)} years</span>
              </div>
              <div className="info-item">
                <span className="info-label">Gender</span>
                <span className="info-value">
                  <span className={`gender-badge ${patient.gender}`}>
                    {patient.gender}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="details-section">
            <h3 className="section-title">Contact Information</h3>
            <div className="section-content">
              <div className="info-item">
                <span className="info-label">Email</span>
                <span className="info-value">
                  {patient.contactInfo?.email || 'Not provided'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Phone</span>
                <span className="info-value">
                  {patient.contactInfo?.phone || 'Not provided'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Address</span>
                <span className="info-value">
                  {patient.contactInfo?.address?.street ? (
                    <>
                      {patient.contactInfo.address.street}<br />
                      {patient.contactInfo.address.city && `${patient.contactInfo.address.city}, `}
                      {patient.contactInfo.address.state} {patient.contactInfo.address.zipCode}
                      {patient.contactInfo.address.country && <br />}
                      {patient.contactInfo.address.country}
                    </>
                  ) : (
                    'Not provided'
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="medical-details">
          <div className="details-section">
            <h3 className="section-title">Allergies</h3>
            <div className="section-content">
              {patient.medicalHistory?.allergies?.length > 0 ? (
                <ul className="list-items">
                  {patient.medicalHistory.allergies.map((allergy, index) => (
                    <li key={index}>{allergy}</li>
                  ))}
                </ul>
              ) : (
                <p className="no-items">No known allergies</p>
              )}
            </div>
          </div>

          <div className="details-section">
            <h3 className="section-title">Current Medications</h3>
            <div className="section-content">
              {patient.medicalHistory?.currentMedications?.length > 0 ? (
                <ul className="list-items">
                  {patient.medicalHistory.currentMedications.map((medication, index) => (
                    <li key={index}>{medication}</li>
                  ))}
                </ul>
              ) : (
                <p className="no-items">No current medications</p>
              )}
            </div>
          </div>

          <div className="details-section">
            <h3 className="section-title">Past Diseases</h3>
            <div className="section-content">
              {patient.medicalHistory?.pastDiseases?.length > 0 ? (
                <ul className="list-items">
                  {patient.medicalHistory.pastDiseases.map((disease, index) => (
                    <li key={index}>{disease}</li>
                  ))}
                </ul>
              ) : (
                <p className="no-items">No past diseases recorded</p>
              )}
            </div>
          </div>

          <div className="details-section">
            <h3 className="section-title">Family History</h3>
            <div className="section-content">
              {patient.medicalHistory?.familyHistory?.length > 0 ? (
                <ul className="list-items">
                  {patient.medicalHistory.familyHistory.map((history, index) => (
                    <li key={index}>{history}</li>
                  ))}
                </ul>
              ) : (
                <p className="no-items">No family history recorded</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetails;