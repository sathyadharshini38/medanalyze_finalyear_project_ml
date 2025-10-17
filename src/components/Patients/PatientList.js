// src/components/Patients/PatientList.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { patientsAPI, handleApiError } from '../../utils/api';
import { toast } from 'react-toastify';
import './Patients.css';

const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchTimeout, setSearchTimeout] = useState(null);

  const patientsPerPage = 10;

  useEffect(() => {
    fetchPatients();
  }, [currentPage]);

  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    const timeout = setTimeout(() => {
      setCurrentPage(1);
      fetchPatients();
    }, 500);
    
    setSearchTimeout(timeout);
    
    return () => clearTimeout(timeout);
  }, [searchTerm]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await patientsAPI.getAll(currentPage, patientsPerPage, searchTerm);
      setPatients(response.data.patients || []);
      setTotalPages(Math.ceil((response.data.total || 0) / patientsPerPage));
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (patientId, patientName) => {
    if (window.confirm(`Are you sure you want to delete ${patientName}?`)) {
      try {
        await patientsAPI.delete(patientId);
        toast.success('Patient deleted successfully');
        fetchPatients();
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

  if (loading && patients.length === 0) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading patients...</p>
      </div>
    );
  }

  return (
    <div className="patients-page">
      <div className="page-header">
        <div className="header-content">
          <h1>Patients</h1>
          <p>Manage your patient records and information</p>
        </div>
        <Link to="/patients/new" className="btn btn-primary">
          + Add New Patient
        </Link>
      </div>

      <div className="patients-controls">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search patients by name, ID, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      {patients.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>No patients found</h3>
          <p>
            {searchTerm 
              ? 'No patients match your search criteria.' 
              : 'Start by adding your first patient to the system.'
            }
          </p>
          <Link to="/patients/new" className="btn btn-primary">
            Add First Patient
          </Link>
        </div>
      ) : (
        <>
          <div className="patients-table-container">
            <table className="patients-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Contact</th>
                  <th>Date Added</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((patient) => (
                  <tr key={patient._id}>
                    <td className="patient-id">{patient.patientId}</td>
                    <td className="patient-name">
                      <Link to={`/patients/${patient._id}`} className="name-link">
                        {patient.firstName} {patient.lastName}
                      </Link>
                    </td>
                    <td>{calculateAge(patient.dateOfBirth)} years</td>
                    <td className="gender">
                      <span className={`gender-badge ${patient.gender}`}>
                        {patient.gender}
                      </span>
                    </td>
                    <td>
                      <div className="contact-info">
                        {patient.contactInfo?.email && (
                          <div>{patient.contactInfo.email}</div>
                        )}
                        {patient.contactInfo?.phone && (
                          <div className="phone">{patient.contactInfo.phone}</div>
                        )}
                      </div>
                    </td>
                    <td>{new Date(patient.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="action-buttons">
                        <Link
                          to={`/patients/${patient._id}`}
                          className="btn btn-small btn-secondary"
                          title="View Details"
                        >
                          👁️
                        </Link>
                        <Link
                          to={`/patients/${patient._id}/edit`}
                          className="btn btn-small btn-outline"
                          title="Edit Patient"
                        >
                          ✏️
                        </Link>
                        <button
                          onClick={() => handleDelete(patient._id, `${patient.firstName} ${patient.lastName}`)}
                          className="btn btn-small btn-danger"
                          title="Delete Patient"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="btn btn-outline"
              >
                ← Previous
              </button>
              
              <div className="page-info">
                Page {currentPage} of {totalPages}
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="btn btn-outline"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PatientList;