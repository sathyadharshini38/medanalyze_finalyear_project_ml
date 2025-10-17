import React, { useState } from 'react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Modify the component to accept predictionResult prop
const BreastCancerCharts = ({ predictionResult }) => {
  const [prediction] = useState(predictionResult || {
    prediction: 1,
    probability: 0.78,
    confidence: 0.78,
    riskLevel: 'High',
    status: 'Malignant'
  });
  
  

  // Pie chart data - Benign vs Malignant probability
  const pieData = [
    { name: 'Benign', value: (1 - predictionResult.probability) * 100, color: '#10b981' },
    { name: 'Malignant', value: predictionResult.probability * 100, color: '#ef4444' }
  ];

  // Risk gauge configuration
  const getRiskGaugeData = () => {
    const probability = predictionResult.probability;
    let fillPercent = 0;
    let color = '#10b981';
    let label = 'Low Risk';

    if (probability >= 0.6) {
      fillPercent = 100;
      color = '#ef4444';
      label = 'High Risk';
    } else if (probability >= 0.3) {
      fillPercent = 66;
      color = '#f59e0b';
      label = 'Medium Risk';
    } else {
      fillPercent = 33;
      color = '#10b981';
      label = 'Low Risk';
    }

    return { fillPercent, color, label };
  };

  const riskGauge = getRiskGaugeData();

  // Custom label for pie chart
  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        className="font-bold text-sm"
      >
        {`${(percent * 100).toFixed(1)}%`}
      </text>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">
          Breast Cancer Prediction Results
        </h1>
        <p className="text-gray-600 mb-8 text-center">
          Analysis and Risk Assessment Dashboard
        </p>

        {/* Status Card */}
        <div className={`mb-8 p-6 rounded-xl shadow-lg ${
          predictionResult.status === 'Malignant' 
            ? 'bg-red-50 border-2 border-red-300' 
            : 'bg-green-50 border-2 border-green-300'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Diagnosis: <span className={predictionResult.status === 'Malignant' ? 'text-red-600' : 'text-green-600'}>
                  {predictionResult.status}
                </span>
              </h2>
              <p className="text-gray-600">
                Confidence Level: <span className="font-semibold">{(predictionResult.confidence * 100).toFixed(1)}%</span>
              </p>
            </div>
            <div className={`text-6xl ${predictionResult.status === 'Malignant' ? 'text-red-500' : 'text-green-500'}`}>
              {predictionResult.status === 'Malignant' ? '⚠️' : '✓'}
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          
          {/* Pie Chart - Benign vs Malignant Probability */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
              Malignancy Probability Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomLabel}
                  outerRadius={100}
                  innerRadius={60}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value.toFixed(1)}%`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-around mt-4">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
                <span className="text-sm text-gray-600">Benign: {((1 - predictionResult.probability) * 100).toFixed(1)}%</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
                <span className="text-sm text-gray-600">Malignant: {(predictionResult.probability * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>

          {/* Risk Indicator Gauge */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
              Risk Level Indicator
            </h3>
            <div className="flex flex-col items-center justify-center h-64">
              {/* Gauge visualization */}
              <div className="relative w-64 h-32 mb-4">
                {/* Background arc */}
                <svg viewBox="0 0 200 100" className="w-full h-full">
                  {/* Low risk section */}
                  <path
                    d="M 20 90 A 80 80 0 0 1 66.67 20"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="20"
                    opacity="0.3"
                  />
                  {/* Medium risk section */}
                  <path
                    d="M 66.67 20 A 80 80 0 0 1 133.33 20"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="20"
                    opacity="0.3"
                  />
                  {/* High risk section */}
                  <path
                    d="M 133.33 20 A 80 80 0 0 1 180 90"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="20"
                    opacity="0.3"
                  />
                  
                  {/* Active fill based on risk level */}
                  {riskGauge.fillPercent >= 33 && (
                    <path
                      d="M 20 90 A 80 80 0 0 1 66.67 20"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="20"
                    />
                  )}
                  {riskGauge.fillPercent >= 66 && (
                    <path
                      d="M 66.67 20 A 80 80 0 0 1 133.33 20"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="20"
                    />
                  )}
                  {riskGauge.fillPercent === 100 && (
                    <path
                      d="M 133.33 20 A 80 80 0 0 1 180 90"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="20"
                    />
                  )}

                  {/* Needle */}
                  <line
                    x1="100"
                    y1="90"
                    x2={100 + 60 * Math.cos((180 - predictionResult.probability * 180) * Math.PI / 180)}
                    y2={90 - 60 * Math.sin((180 - predictionResult.probability * 180) * Math.PI / 180)}
                    stroke="#1f2937"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="100" cy="90" r="6" fill="#1f2937" />
                </svg>
              </div>

              {/* Risk level labels */}
              <div className="flex justify-between w-64 text-xs text-gray-500 mb-2">
                <span>Low</span>
                <span>Medium</span>
                <span>High</span>
              </div>

              {/* Current risk status */}
              <div className={`text-center mt-4 px-6 py-3 rounded-lg font-bold text-xl ${
                riskGauge.label === 'High Risk' ? 'bg-red-100 text-red-700' :
                riskGauge.label === 'Medium Risk' ? 'bg-amber-100 text-amber-700' :
                'bg-green-100 text-green-700'
              }`}>
                {riskGauge.label}
              </div>
              <p className="text-gray-600 mt-2 text-sm">
                Malignancy Probability: {(predictionResult.probability * 100).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

       

        {/* Recommendations */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Recommendations
          </h3>
          <ul className="space-y-2">
            {predictionResult.riskLevel === 'High' ? (
              <>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700">Immediate consultation with oncologist required</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700">Biopsy and comprehensive imaging recommended</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700">Discuss treatment options with medical team</span>
                </li>
              </>
            ) : predictionResult.riskLevel === 'Medium' ? (
              <>
                <li className="flex items-start">
                  <span className="text-amber-500 mr-2">•</span>
                  <span className="text-gray-700">Follow-up with breast specialist recommended</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-500 mr-2">•</span>
                  <span className="text-gray-700">Additional diagnostic tests may be needed</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-500 mr-2">•</span>
                  <span className="text-gray-700">Regular monitoring and follow-up appointments</span>
                </li>
              </>
            ) : (
              <>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  <span className="text-gray-700">Continue routine breast cancer screenings</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  <span className="text-gray-700">Annual mammography as per age guidelines</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  <span className="text-gray-700">Maintain healthy lifestyle habits</span>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BreastCancerCharts;