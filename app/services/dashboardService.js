import { dashboardSampleData } from './sampleData';

// This function simulates fetching dashboard data from an API
// In the future, this would be replaced with an actual API call
export const fetchDashboardData = async (userId) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Return sample data
  return dashboardSampleData;
};
