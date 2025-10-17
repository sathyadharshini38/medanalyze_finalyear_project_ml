import React, { useState } from 'react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

const DiabetesCharts = ({ predictionResult }) => {
  const [prediction] = useState(predictionResult || {
    prediction: 1,
    probability: 0.72,
    confidence: 0.72,
    riskLevel: 'High',
    status: 'High Risk'
  });


  // Risk factors data
  const riskFactorsData = [
    { factor: 'Glucose', value: 85, threshold: 100 },
    { factor: 'BMI', value: 75, threshold: 100 },
    { factor: 'Age', value: 60, threshold: 100 },
    { factor: 'BP', value: 70, threshold: 100 },
    { factor: 'Family History', value: 80, threshold: 100 }
  ];

  const pieData = [
    { name: 'No Diabetes', value: (1 - prediction.probability) * 100, color: '#10b981' },
    { name: 'Diabetes Risk', value: prediction.probability * 100, color: '#ef4444' }
  ];

  const getRiskGaugeData = () => {
    const probability = prediction.probability;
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">
          Diabetes Risk Assessment Results
        </h1>
        <p className="text-gray-600 mb-8 text-center">
          Comprehensive Analysis Dashboard
        </p>

        <div className={`mb-8 p-6 rounded-xl shadow-lg ${
          prediction.status === 'High Risk' 
            ? 'bg-red-50 border-2 border-red-300' 
            : prediction.status === 'Medium Risk'
            ? 'bg-amber-50 border-2 border-amber-300'
            : 'bg-green-50 border-2 border-green-300'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Risk Level: <span className={
                  prediction.status === 'High Risk' ? 'text-red-600' : 
                  prediction.status === 'Medium Risk' ? 'text-amber-600' :
                  'text-green-600'
                }>
                  {prediction.status}
                </span>
              </h2>
              <p className="text-gray-600">
                Confidence Level: <span className="font-semibold">{(prediction.confidence * 100).toFixed(1)}%</span>
              </p>
            </div>
            <div className={`text-6xl ${
              prediction.status === 'High Risk' ? 'text-red-500' : 
              prediction.status === 'Medium Risk' ? 'text-amber-500' :
              'text-green-500'
            }`}>
              {prediction.status === 'High Risk' ? '⚠️' : prediction.status === 'Medium Risk' ? '⚡' : '✓'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
              Diabetes Risk Probability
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
                <span className="text-sm text-gray-600">No Risk: {((1 - prediction.probability) * 100).toFixed(1)}%</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
                <span className="text-sm text-gray-600">At Risk: {(prediction.probability * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
              Risk Level Indicator
            </h3>
            <div className="flex flex-col items-center justify-center h-64">
              <div className="relative w-64 h-32 mb-4">
                <svg viewBox="0 0 200 100" className="w-full h-full">
                  <path
                    d="M 20 90 A 80 80 0 0 1 66.67 20"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="20"
                    opacity="0.3"
                  />
                  <path
                    d="M 66.67 20 A 80 80 0 0 1 133.33 20"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="20"
                    opacity="0.3"
                  />
                  <path
                    d="M 133.33 20 A 80 80 0 0 1 180 90"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="20"
                    opacity="0.3"
                  />
                  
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

                  <line
                    x1="100"
                    y1="90"
                    x2={100 + 60 * Math.cos((180 - prediction.probability * 180) * Math.PI / 180)}
                    y2={90 - 60 * Math.sin((180 - prediction.probability * 180) * Math.PI / 180)}
                    stroke="#1f2937"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="100" cy="90" r="6" fill="#1f2937" />
                </svg>
              </div>

              <div className="flex justify-between w-64 text-xs text-gray-500 mb-2">
                <span>Low</span>
                <span>Medium</span>
                <span>High</span>
              </div>

              <div className={`text-center mt-4 px-6 py-3 rounded-lg font-bold text-xl ${
                riskGauge.label === 'High Risk' ? 'bg-red-100 text-red-700' :
                riskGauge.label === 'Medium Risk' ? 'bg-amber-100 text-amber-700' :
                'bg-green-100 text-green-700'
              }`}>
                {riskGauge.label}
              </div>
              <p className="text-gray-600 mt-2 text-sm">
                Risk Probability: {(prediction.probability * 100).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Risk Factors Analysis
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={riskFactorsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="factor" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#3b82f6" name="Current Level" />
                <Bar dataKey="threshold" fill="#ef4444" opacity={0.3} name="Risk Threshold" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Recommendations
          </h3>
          <ul className="space-y-2">
            {prediction.riskLevel === 'High' ? (
              <>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700">Immediate consultation with endocrinologist recommended</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700">HbA1c test and comprehensive metabolic panel needed</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700">Start dietary modifications and exercise program</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700">Monitor blood glucose levels daily</span>
                </li>
              </>
            ) : prediction.riskLevel === 'Medium' ? (
              <>
                <li className="flex items-start">
                  <span className="text-amber-500 mr-2">•</span>
                  <span className="text-gray-700">Schedule follow-up with primary care physician</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-500 mr-2">•</span>
                  <span className="text-gray-700">Implement lifestyle changes to reduce risk</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-500 mr-2">•</span>
                  <span className="text-gray-700">Regular glucose monitoring recommended</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-500 mr-2">•</span>
                  <span className="text-gray-700">Maintain healthy weight through diet and exercise</span>
                </li>
              </>
            ) : (
              <>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  <span className="text-gray-700">Continue healthy lifestyle habits</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  <span className="text-gray-700">Annual diabetes screening recommended</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  <span className="text-gray-700">Maintain balanced diet and regular exercise</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  <span className="text-gray-700">Monitor weight and blood pressure regularly</span>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DiabetesCharts;