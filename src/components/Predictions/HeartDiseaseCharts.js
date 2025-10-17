import React, { useState } from 'react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Heart } from 'lucide-react';

const HeartDiseaseCharts = ({ predictionResult }) => {
  const [prediction] = useState(predictionResult || {
    prediction: 1,
    probability: 0.68,
    confidence: 0.68,
    riskLevel: 'High',
    status: 'Heart Disease Risk'
  });

  const [historicalData] = useState([
    { date: '2025-01', probability: 0.25, riskLevel: 'Low', cholesterol: 180, bp: 120 },
    { date: '2025-04', probability: 0.42, riskLevel: 'Medium', cholesterol: 210, bp: 130 },
    { date: '2025-07', probability: 0.55, riskLevel: 'Medium', cholesterol: 235, bp: 140 },
    { date: '2025-10', probability: 0.68, riskLevel: 'High', cholesterol: 260, bp: 150 }
  ]);

  const riskFactorsData = [
    { factor: 'Cholesterol', value: 85, threshold: 100 },
    { factor: 'Blood Pressure', value: 78, threshold: 100 },
    { factor: 'Age', value: 65, threshold: 100 },
    { factor: 'Smoking', value: 90, threshold: 100 },
    { factor: 'Family History', value: 75, threshold: 100 }
  ];

  const radarData = [
    { metric: 'Cholesterol', value: 85, fullMark: 100 },
    { metric: 'BP', value: 78, fullMark: 100 },
    { metric: 'Age', value: 65, fullMark: 100 },
    { metric: 'Smoking', value: 90, fullMark: 100 },
    { metric: 'Exercise', value: 40, fullMark: 100 },
    { metric: 'Diet', value: 55, fullMark: 100 }
  ];

  const pieData = [
    { name: 'No Risk', value: (1 - prediction.probability) * 100, color: '#10b981' },
    { name: 'Heart Disease Risk', value: prediction.probability * 100, color: '#ef4444' }
  ];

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
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-red-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">
          Heart Disease Risk Assessment
        </h1>
        <p className="text-gray-600 mb-8 text-center">
          Cardiovascular Health Analysis Dashboard
        </p>

        <div className={`mb-8 p-6 rounded-xl shadow-lg ${
          prediction.status === 'Heart Disease Risk' 
            ? 'bg-red-50 border-2 border-red-300' 
            : prediction.status === 'Medium Risk'
            ? 'bg-amber-50 border-2 border-amber-300'
            : 'bg-green-50 border-2 border-green-300'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Assessment: <span className={
                  prediction.status === 'Heart Disease Risk' ? 'text-red-600' : 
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
            <Heart 
              className={`${
                prediction.status === 'Heart Disease Risk' ? 'text-red-500' : 
                prediction.status === 'Medium Risk' ? 'text-amber-500' :
                'text-green-500'
              }`}
              size={64}
              fill="currentColor"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">
              Heart Disease Probability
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
              Risk Factor Profile
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: '#6b7280', fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#6b7280' }} />
                <Radar 
                  name="Risk Level" 
                  dataKey="value" 
                  stroke="#ef4444" 
                  fill="#ef4444" 
                  fillOpacity={0.6} 
                />
                <Tooltip />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Risk Factors Comparison
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={riskFactorsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="factor" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#ef4444" name="Current Level" />
                <Bar dataKey="threshold" fill="#fca5a5" opacity={0.3} name="Risk Threshold" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Risk Progression Over Time
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={historicalData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis 
                  domain={[0, 1]}
                  tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                />
                <Tooltip 
                  formatter={(value) => `${(value * 100).toFixed(1)}%`}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="probability" 
                  stroke="#dc2626" 
                  strokeWidth={3}
                  name="Heart Disease Risk"
                  dot={{ fill: '#dc2626', r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Key Health Metrics
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700 font-medium">Cholesterol Level</span>
                <span className="text-red-600 font-bold">260 mg/dL</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700 font-medium">Blood Pressure</span>
                <span className="text-red-600 font-bold">150/95 mmHg</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700 font-medium">Resting Heart Rate</span>
                <span className="text-amber-600 font-bold">88 bpm</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700 font-medium">Max Heart Rate</span>
                <span className="text-green-600 font-bold">162 bpm</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700 font-medium">Exercise Capacity</span>
                <span className="text-amber-600 font-bold">Moderate</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Risk Category Breakdown
            </h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Cardiovascular Risk</span>
                  <span className="text-sm font-medium text-red-600">85%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-red-500 h-3 rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Lifestyle Factors</span>
                  <span className="text-sm font-medium text-amber-600">75%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-amber-500 h-3 rounded-full" style={{ width: '75%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Genetic Predisposition</span>
                  <span className="text-sm font-medium text-red-600">80%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-red-500 h-3 rounded-full" style={{ width: '80%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Age-Related Risk</span>
                  <span className="text-sm font-medium text-amber-600">65%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-amber-500 h-3 rounded-full" style={{ width: '65%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Metabolic Health</span>
                  <span className="text-sm font-medium text-amber-600">70%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-amber-500 h-3 rounded-full" style={{ width: '70%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Clinical Recommendations
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-red-600 mb-2">Immediate Actions</h4>
              <ul className="space-y-2">
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700">Schedule consultation with cardiologist within 2 weeks</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700">Complete lipid panel and cardiac stress test</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700">Begin blood pressure monitoring twice daily</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  <span className="text-gray-700">Consider statin therapy for cholesterol management</span>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-amber-600 mb-2">Lifestyle Modifications</h4>
              <ul className="space-y-2">
                <li className="flex items-start">
                  <span className="text-amber-500 mr-2">•</span>
                  <span className="text-gray-700">Adopt Mediterranean or DASH diet immediately</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-500 mr-2">•</span>
                  <span className="text-gray-700">Start with 150 minutes moderate exercise weekly</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-500 mr-2">•</span>
                  <span className="text-gray-700">Quit smoking and limit alcohol consumption</span>
                </li>
                <li className="flex items-start">
                  <span className="text-amber-500 mr-2">•</span>
                  <span className="text-gray-700">Stress management through meditation or yoga</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeartDiseaseCharts;