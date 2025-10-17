import React from 'react';
import jsPDF from 'jspdf'
// PDF Export Utility using jsPDF
// Note: You'll need to install: npm install jspdf jspdf-autotable

export const exportPredictionToPDF = (prediction) => {
  // Dynamic import to avoid bundling issues
  import('jspdf').then(({ default: jsPDF }) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let yPosition = margin;

    // Helper function to check if we need a new page
    const checkPageBreak = (requiredSpace) => {
      if (yPosition + requiredSpace > pageHeight - margin) {
        doc.addPage();
        yPosition = margin;
        return true;
      }
      return false;
    };

    // Header
    doc.setFillColor(41, 128, 185);
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text('Medical Prediction Report', margin, 25);
    
    yPosition = 50;

    // Patient Information Section
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text('Patient Information', margin, yPosition);
    yPosition += 10;

    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Name: ${prediction.patientId?.firstName || ''} ${prediction.patientId?.lastName || ''}`, margin, yPosition);
    yPosition += 7;
    doc.text(`Patient ID: ${prediction.patientId?.patientId || 'N/A'}`, margin, yPosition);
    yPosition += 7;
    doc.text(`Date: ${new Date(prediction.createdAt).toLocaleString()}`, margin, yPosition);
    yPosition += 15;

    // Prediction Results Section
    checkPageBreak(40);
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text('Prediction Results', margin, yPosition);
    yPosition += 10;

    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    
    const formatModelName = (modelType) => {
      const modelNames = {
        diabetes: 'Diabetes Risk Assessment',
        heart: 'Heart Disease Risk Assessment',
        breast_cancer: 'Breast Cancer Risk Assessment'
      };
      return modelNames[modelType] || modelType;
    };

    doc.text(`Model: ${formatModelName(prediction.modelType)}`, margin, yPosition);
    yPosition += 7;
    
    // Risk Level with color
    const riskLevel = prediction.mlResult?.riskLevel || 'Unknown';
    doc.setFont(undefined, 'bold');
    doc.text('Risk Level: ', margin, yPosition);
    
    // Set color based on risk level
    if (riskLevel.toLowerCase().includes('high')) {
      doc.setTextColor(220, 53, 69);
    } else if (riskLevel.toLowerCase().includes('medium') || riskLevel.toLowerCase().includes('moderate')) {
      doc.setTextColor(255, 193, 7);
    } else if (riskLevel.toLowerCase().includes('low')) {
      doc.setTextColor(40, 167, 69);
    }
    
    doc.text(riskLevel, margin + 25, yPosition);
    doc.setTextColor(0, 0, 0);
    doc.setFont(undefined, 'normal');
    yPosition += 7;

    const probability = prediction.mlResult?.probability 
      ? (prediction.mlResult.probability * 100).toFixed(2) 
      : 0;
    doc.text(`Probability: ${probability}%`, margin, yPosition);
    yPosition += 7;

    const confidence = prediction.mlResult?.confidence 
      ? (prediction.mlResult.confidence * 100).toFixed(2) 
      : 0;
    doc.text(`Confidence: ${confidence}%`, margin, yPosition);
    yPosition += 7;

    if (prediction.mlResult?.status) {
      doc.text(`Status: ${prediction.mlResult.status}`, margin, yPosition);
      yPosition += 7;
    }
    yPosition += 10;

    // Risk Factors Section
    if (prediction.mlResult?.riskFactors && prediction.mlResult.riskFactors.length > 0) {
      checkPageBreak(40);
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('Identified Risk Factors', margin, yPosition);
      yPosition += 10;

      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      
      prediction.mlResult.riskFactors.forEach((factor, idx) => {
        checkPageBreak(10);
        doc.text(`${idx + 1}. ${factor}`, margin + 5, yPosition);
        yPosition += 7;
      });
      yPosition += 10;
    }

    // Recommendations Section
    if (prediction.mlResult?.recommendations && prediction.mlResult.recommendations.length > 0) {
      checkPageBreak(40);
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('Recommendations', margin, yPosition);
      yPosition += 10;

      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      
      prediction.mlResult.recommendations.forEach((rec, idx) => {
        checkPageBreak(10);
        doc.text(`${idx + 1}. ${rec}`, margin + 5, yPosition);
        yPosition += 7;
      });
      yPosition += 10;
    }

    // Additional Notes
    if (prediction.notes) {
      checkPageBreak(40);
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('Additional Notes', margin, yPosition);
      yPosition += 10;

      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      
      // Split text to fit within margins
      const splitNotes = doc.splitTextToSize(prediction.notes, pageWidth - 2 * margin);
      splitNotes.forEach(line => {
        checkPageBreak(7);
        doc.text(line, margin, yPosition);
        yPosition += 7;
      });
      yPosition += 10;
    }

    // Created By
    if (prediction.createdBy) {
      checkPageBreak(30);
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('Healthcare Provider', margin, yPosition);
      yPosition += 10;

      doc.setFontSize(11);
      doc.setFont(undefined, 'normal');
      doc.text(`${prediction.createdBy.firstName} ${prediction.createdBy.lastName}`, margin, yPosition);
    }

    // Footer
    const footerY = pageHeight - 15;
    doc.setFontSize(9);
    doc.setTextColor(128, 128, 128);
    doc.text('This is a computer-generated report. For medical advice, please consult a healthcare professional.', pageWidth / 2, footerY, { align: 'center' });

    // Generate filename
    const patientName = `${prediction.patientId?.firstName || 'Patient'}_${prediction.patientId?.lastName || ''}`.replace(/\s+/g, '_');
    const date = new Date(prediction.createdAt).toISOString().split('T')[0];
    const filename = `Prediction_Report_${patientName}_${date}.pdf`;

    // Save the PDF
    doc.save(filename);
  }).catch(error => {
    console.error('Error loading jsPDF:', error);
    alert('Failed to generate PDF. Please ensure jsPDF is installed.');
  });
};



  
  


