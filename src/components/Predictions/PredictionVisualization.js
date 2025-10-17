import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { predictionsAPI, handleApiError } from '../../utils/api';
import { toast } from 'react-toastify';
import BreastCancerCharts from './BreastCancerCharts';
import DiabetesCharts from './DiabetesCharts';
import HeartDiseaseCharts from './HeartDiseaseCharts';

const PredictionVisualization = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrediction();
  }, [id]);

  const fetchPrediction = async () => {
    try {
      const response = await predictionsAPI.getById(id);
      setPrediction(response.data.data);
    } catch (error) {
      toast.error(handleApiError(error));
      navigate('/predictions');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading visualization...</p>
      </div>
    );
  }

  if (!prediction) {
    return <div>Prediction not found</div>;
  }

  const renderVisualization = () => {
    switch (prediction.modelType) {
      case 'breast_cancer':
        return <BreastCancerCharts predictionResult={prediction.mlResult} />;
      case 'diabetes':
        return <DiabetesCharts predictionResult={prediction.mlResult} />;
      case 'heart':
        return <HeartDiseaseCharts predictionResult={prediction.mlResult} />;
      default:
        return <div>Visualization not available for this model type</div>;
    }
  };

  return (
    <div className="prediction-visualization-page">
      <div className="page-header">
        <button 
          onClick={() => navigate('/predictions')}
          className="btn btn-secondary"
        >
          ← Back to Predictions
        </button>
        <button 
          onClick={() => navigate(`/predictions/${id}`)}
          className="btn btn-outline"
        >
          View Details
        </button>
      </div>
      {renderVisualization()}
    </div>
  );
};

export default PredictionVisualization;