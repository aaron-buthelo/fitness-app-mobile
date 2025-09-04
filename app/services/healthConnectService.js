// This is a mock implementation that doesn't rely on expo-health-connect
// to avoid bundling errors in Expo Go

/**
 * Check if Health Connect is available on the device
 * @returns {Promise<boolean>} Whether Health Connect is available
 */
export const isHealthConnectAvailable = async () => {
  console.log('[HealthConnectService] Using mock implementation, returning available: true');
  return true;
};

/**
 * Request permissions for health data access
 * @returns {Promise<boolean>} Whether permissions were granted
 */
export const requestHealthPermissions = async () => {
  console.log('[HealthConnectService] Using mock implementation, returning permissions: true');
  return true;
};

/**
 * Get all health data at once
 * @returns {Promise<Object>} Combined health data
 */
export const getAllHealthData = async () => {
  console.log('[HealthConnectService] Using mock implementation for all health metrics');
  return getMockHealthData();
};

/**
 * Get mock health data for testing
 * @returns {Object} Mock health data
 */
export const getMockHealthData = () => {
  // Generate slightly different values each time for a more realistic experience
  const randomFactor = (Math.random() * 0.2) + 0.9; // Between 0.9 and 1.1
  
  return {
    steps: Math.round(8432 * randomFactor),
    heartRate: Math.round(72 * randomFactor),
    calories: Math.round(1842 * randomFactor),
    distance: Math.round(57 * randomFactor) / 10, // Keep to 1 decimal place
    lastUpdated: new Date().toISOString()
  };
};
