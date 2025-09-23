/**
 * Disease Report Actions
 * Functions to handle disease report data operations
 */

/**
 * Add patient data to the database
 * @param {Object} patientData - The disease report data
 * @param {string} patientData.patientName - Patient's full name
 * @param {string} patientData.ageGroup - Age group (0-5, 6-17, 18-60, 60+)
 * @param {number} patientData.latitude - GPS latitude
 * @param {number} patientData.longitude - GPS longitude
 * @param {number} patientData.locationAccuracy - GPS accuracy in meters
 * @param {Array<string>} patientData.symptoms - Array of symptom values
 * @param {string} patientData.onsetDate - Symptom onset date (YYYY-MM-DD)
 * @param {string} patientData.severity - Severity level (mild, moderate, severe, critical)
 * @param {string} patientData.description - Free-text symptom description
 * @param {string} patientData.waterSource - Drinking water source
 * @param {string} patientData.reportedBy - ASHA worker Clerk user ID
 * @param {string} patientData.reportedByName - ASHA worker name
 * @returns {Promise<Object>} Response from the API
 */
export const addPatientData = async (patientData) => {
  try {
    // Your backend API endpoint - automatic environment detection
    const API_ENDPOINT = __DEV__ 
      ? 'http://127.0.0.1:3000/api/disease-reports'  // Development - use 127.0.0.1 for Expo Web
      : 'https://your-app-name.onrender.com/api/disease-reports'; // Production
    
    // Alternative: You could also use Constants.manifest for more control
    // import Constants from 'expo-constants';
    // const API_ENDPOINT = Constants.manifest?.extra?.apiUrl || 'fallback-url';
    
    console.log(`🌐 Using API endpoint: ${API_ENDPOINT} (DEV: ${__DEV__})`);
    console.log('Preparing to submit patient data:', patientData);
    
    // Validate required fields
    if (!patientData.patientName) {
      throw new Error('Patient name is required');
    }
    if (!patientData.ageGroup) {
      throw new Error('Age group is required');
    }
    if (!patientData.symptoms || patientData.symptoms.length === 0) {
      throw new Error('At least one symptom is required');
    }
    if (!patientData.reportedBy) {
      throw new Error('Reporter ID is required');
    }

    // Prepare data payload (matching your backend schema)
    const payload = {
      patient_name: patientData.patientName,
      age_group: patientData.ageGroup,
      latitude: patientData.latitude,
      longitude: patientData.longitude,
      location_accuracy: patientData.locationAccuracy,
      symptoms: patientData.symptoms,
      onset_date: patientData.onsetDate,
      severity: patientData.severity,
      description: patientData.description || '',
      water_source: patientData.waterSource,
      reported_by: patientData.reportedBy,
    };

    console.log('Submitting payload to backend:', payload);

    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Successfully submitted patient data:', result);
    return {
      success: true,
      message: 'Disease report submitted successfully',
      data: result,
    };

  } catch (error) {
    console.error('❌ Error submitting patient data:', error);
    throw error;
  }
};

/**
 * Get all disease reports (for future use)
 * @returns {Promise<Array>} Array of disease reports
 */
export const getDiseaseReports = async () => {
  try {
    // TODO: Implement when needed
    console.log('📋 Getting disease reports...');
    
    // Temporary mock data
    return [];
  } catch (error) {
    console.error('❌ Error fetching disease reports:', error);
    throw error;
  }
};

/**
 * Get disease reports by ASHA worker (for future use)
 * @param {string} workerId - ASHA worker's Clerk user ID
 * @returns {Promise<Array>} Array of disease reports by the worker
 */
export const getDiseaseReportsByWorker = async (workerId) => {
  try {
    // TODO: Implement when needed
    console.log('📋 Getting disease reports for worker:', workerId);
    
    // Temporary mock data
    return [];
  } catch (error) {
    console.error('❌ Error fetching worker reports:', error);
    throw error;
  }
};