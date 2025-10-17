// src/components/Predictions/PredictionHistory.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { predictionsAPI, handleApiError } from '../../utils/api';
import { exportPredictionToPDF } from '../../utils/pdfExport';
import { toast } from 'react-toastify';
import './Predictions.css';

const PredictionHistory = () => {
  const navigate = useNavigate();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterModel, setFilterModel] = useState('');
  const [latestPrediction, setLatestPrediction] = useState(null);
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const predictionsPerPage = 10;

  useEffect(() => {
    fetchPredictions();
  }, [currentPage, filterModel]);

  const fetchPredictions = async () => {
    try {
      setLoading(true);
      const response = await predictionsAPI.getAll('', currentPage, predictionsPerPage);
      let fetchedPredictions = response.data.predictions || [];

      // Filter by model type if selected
      if (filterModel) {
        fetchedPredictions = fetchedPredictions.filter(
          p => p.modelType === filterModel
        );
      }

      setPredictions(fetchedPredictions);

      // Set latest prediction as the first one (assuming it's sorted newest first)
      setLatestPrediction(fetchedPredictions.length > 0 ? fetchedPredictions[0] : null);

      // Pagination logic
      const total = response.data.pagination?.total || 0;
      setTotalPages(Math.ceil(total / predictionsPerPage));
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (prediction) => {
    setSelectedPrediction(prediction);
    setShowDetailsModal(true);
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedPrediction(null);
  };

  const getStatusColor = (riskLevel) => {
    switch (riskLevel?.toLowerCase()) {
      case 'high':
      case 'high risk':
        return 'status-danger';
      case 'medium':
      case 'moderate risk':
        return 'status-warning';
      case 'low':
      case 'low risk':
        return 'status-success';
      default:
        return 'status-pending';
    }
  };

  const getConfidenceColor = (confidence) => {
    if (!confidence) return 'confidence-low';
    if (confidence >= 0.8) return 'confidence-high';
    if (confidence >= 0.6) return 'confidence-medium';
    return 'confidence-low';
  };

  const formatModelName = (modelType) => {
    const modelNames = {
      diabetes: 'Diabetes',
      heart: 'Heart Disease',
      breast_cancer: 'Breast Cancer'
    };
    return modelNames[modelType] || modelType;
  };

  if (loading && predictions.length === 0) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading predictions...</p>
      </div>
    );
  }

  return (
    <div className="predictions-page">
      {/* Latest Prediction Featured Card */}
      {latestPrediction && (
        <div className="latest-prediction-card">
          <h2>Latest Prediction</h2>
          <div className="prediction-card featured">
            <div className="card-header">
              <div className="patient-info">
                <h4>
                  {latestPrediction.patientId?.firstName} {latestPrediction.patientId?.lastName}
                </h4>
                <p className="patient-id">ID: {latestPrediction.patientId?.patientId || 'N/A'}</p>
              </div>
              <div className={`prediction-status ${getStatusColor(latestPrediction.mlResult?.riskLevel)}`}>
                {latestPrediction.mlResult?.riskLevel || 'Pending'}
              </div>
            </div>
            
            <div className="card-content">
              <div className="prediction-meta">
                <div className="meta-item">
                  <span className="label">Model:</span>
                  <span className="value">{formatModelName(latestPrediction.modelType)}</span>
                </div>
                <div className="meta-item">
                  <span className="label">Probability:</span>
                  <span className={`value ${getConfidenceColor(latestPrediction.mlResult?.probability)}`}>
                    {(latestPrediction.mlResult?.probability ? (latestPrediction.mlResult.probability * 100).toFixed(1) : 0)}%
                  </span>
                </div>
                <div className="meta-item">
                  <span className="label">Date:</span>
                  <span className="value">{new Date(latestPrediction.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Risk Factors Preview */}
              {latestPrediction.mlResult?.riskFactors && latestPrediction.mlResult.riskFactors.length > 0 && (
                <div className="risk-factors-preview">
                  <span className="label">Top Risk Factors:</span>
                  <ul className="risk-list-compact">
                    {latestPrediction.mlResult.riskFactors.slice(0, 3).map((factor, idx) => (
                      <li key={idx}>{factor}</li>
                    ))}
                  </ul>
                  {latestPrediction.mlResult.riskFactors.length > 3 && (
                    <span className="more-text">+{latestPrediction.mlResult.riskFactors.length - 3} more</span>
                  )}
                </div>
              )}
            </div>
            
            <div className="card-actions">
              <button
                className="btn btn-info"
                onClick={() => handleViewDetails(latestPrediction)}
              >
                View Full Details
              </button>
              <button
                onClick={() => navigate(`/predictions/${latestPrediction._id}/visualization`)}
                className="btn btn-info"
              >
                 View Visualization Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="page-header">
        <div className="header-content">
          <h1>Prediction History</h1>
          <p>View and manage all medical predictions and assessments</p>
        </div>
        <Link to="/predictions/new" className="btn btn-primary">
          + New Prediction
        </Link>
      </div>

      {/* Filter Controls */}
      <div className="predictions-controls">
        <div className="filter-container">
          <label htmlFor="modelFilter">Filter by Model:</label>
          <select
            id="modelFilter"
            value={filterModel}
            onChange={(e) => setFilterModel(e.target.value)}
            className="filter-select"
          >
            <option value="">All Models</option>
            <option value="diabetes">Diabetes Risk</option>
            <option value="heart">Heart Disease</option>
            <option value="breast_cancer">Breast Cancer Risk</option>
          </select>
        </div>
      </div>

      {/* Empty State or Predictions Grid */}
      {predictions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No predictions found</h3>
          <p>
            {filterModel
              ? 'No predictions match your filter criteria.'
              : 'Start by creating your first medical prediction.'}
          </p>
          <Link to="/predictions/new" className="btn btn-primary">
            Create First Prediction
          </Link>
        </div>
      ) : (
        <>
          {/* Predictions Grid */}
          <div className="predictions-grid">
            {predictions.map((prediction) => (
              <div key={prediction._id} className="prediction-card">
                <div className="card-header">
                  <div className="patient-info">
                    <h4>{prediction.patientId?.firstName} {prediction.patientId?.lastName}</h4>
                    <p className="patient-id">ID: {prediction.patientId?.patientId || 'N/A'}</p>
                  </div>
                  <div className={`prediction-status ${getStatusColor(prediction.mlResult?.riskLevel)}`}>
                    {prediction.mlResult?.riskLevel || 'Pending'}
                  </div>
                </div>

                <div className="card-content">
                  <div className="prediction-meta">
                    <div className="meta-item">
                      <span className="label">Model:</span>
                      <span className="value">{formatModelName(prediction.modelType)}</span>
                    </div>
                    <div className="meta-item">
                      <span className="label">Probability:</span>
                      <span className={`value ${getConfidenceColor(prediction.mlResult?.probability)}`}>
                        {(prediction.mlResult?.probability ? (prediction.mlResult.probability * 100).toFixed(1) : 0)}%
                      </span>
                    </div>
                    <div className="meta-item">
                      <span className="label">Date:</span>
                      <span className="value">
                        {new Date(prediction.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Risk Factors Summary */}
                  {prediction.mlResult?.riskFactors && prediction.mlResult.riskFactors.length > 0 && (
                    <div className="risk-summary">
                      <span className="label">Risk Factors:</span>
                      <span className="count-badge">{prediction.mlResult.riskFactors.length} identified</span>
                    </div>
                  )}
                </div>

                <div className="card-actions">
                  <button
                    className="btn btn-info"
                    onClick={() => handleViewDetails(prediction)}
                  >
                    View Details
                  </button>
                  <button
                    className="btn btn-info"
                    onClick={() => navigate(`/predictions/${prediction._id}/visualization`)}
                  >
                    Visualization Dashboard
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => exportPredictionToPDF(prediction)}
                  >
                    Export
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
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

      {/* Details Modal */}
      {showDetailsModal && selectedPrediction && (
        <div className="modal-overlay" onClick={closeDetailsModal}>
          <div className="modal-content prediction-details-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Prediction Details</h2>
              <button className="close-button" onClick={closeDetailsModal}>×</button>
            </div>

            <div className="modal-body">
              {/* Patient Info */}
              <div className="detail-section">
                <h3>Patient Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Name</span>
                    <span className="value">
                      {selectedPrediction.patientId?.firstName} {selectedPrediction.patientId?.lastName}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="label">Patient ID</span>
                    <span className="value">{selectedPrediction.patientId?.patientId || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Prediction Date</span>
                    <span className="value">
                      {new Date(selectedPrediction.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Prediction Results */}
              <div className="detail-section">
                <h3>Prediction Results</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Model Used</span>
                    <span className="value">{formatModelName(selectedPrediction.modelType)}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Risk Level</span>
                    <span className={`prediction-status ${getStatusColor(selectedPrediction.mlResult?.riskLevel)}`}>
                      {selectedPrediction.mlResult?.riskLevel || 'Unknown'}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="label">Probability</span>
                    <span className={`value ${getConfidenceColor(selectedPrediction.mlResult?.probability)}`}>
                      {(selectedPrediction.mlResult?.probability ? (selectedPrediction.mlResult.probability * 100).toFixed(2) : 0)}%
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="label">Confidence</span>
                    <span className={`value ${getConfidenceColor(selectedPrediction.mlResult?.confidence)}`}>
                      {(selectedPrediction.mlResult?.confidence ? (selectedPrediction.mlResult.confidence * 100).toFixed(2) : 0)}%
                    </span>
                  </div>
                  {selectedPrediction.mlResult?.status && (
                    <div className="info-item full-width">
                      <span className="label">Status</span>
                      <span className="value">{selectedPrediction.mlResult.status}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Risk Factors */}
              {selectedPrediction.mlResult?.riskFactors && selectedPrediction.mlResult.riskFactors.length > 0 && (
                <div className="detail-section">
                  <h3>Identified Risk Factors</h3>
                  <ul className="risk-factors-list">
                    {selectedPrediction.mlResult.riskFactors.map((factor, idx) => (
                      <li key={idx} className="risk-factor-item">
                        <span className="risk-icon">⚠️</span>
                        <span>{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              {selectedPrediction.mlResult?.recommendations && selectedPrediction.mlResult.recommendations.length > 0 && (
                <div className="detail-section">
                  <h3>Recommendations</h3>
                  <ul className="recommendations-list">
                    {selectedPrediction.mlResult.recommendations.map((rec, idx) => (
                      <li key={idx} className="recommendation-item">
                        <span className="rec-icon">✓</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Notes */}
              {selectedPrediction.notes && (
                <div className="detail-section">
                  <h3>Additional Notes</h3>
                  <p className="notes-full">{selectedPrediction.notes}</p>
                </div>
              )}

              {/* Created By */}
              {selectedPrediction.createdBy && (
                <div className="detail-section">
                  <h3>Created By</h3>
                  <div className="info-grid">
                    <div className="info-item">
                      <span className="label">Healthcare Provider</span>
                      <span className="value">
                        {selectedPrediction.createdBy.firstName} {selectedPrediction.createdBy.lastName}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeDetailsModal}>
                Close
              </button>
              <button
                className="btn btn-primary"
                onClick={() => exportPredictionToPDF(selectedPrediction)}
              >
                Export Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionHistory;