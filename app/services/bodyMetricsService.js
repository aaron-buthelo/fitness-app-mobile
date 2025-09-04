// API base URL
const API_BASE_URL = 'https://fitness-app-backend-lively-fire-1159.fly.dev/api/bodymetrics';

// Helper to get current week number
export const getCurrentWeek = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now - start + (start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000;
  const oneWeek = 604800000;
  return Math.floor(diff / oneWeek) + 1;
};

// Helper to get week key (year-week format)
export const getWeekKey = (date = new Date()) => {
  const year = date.getFullYear();
  const start = new Date(year, 0, 1);
  const diff = date - start + (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  const oneWeek = 604800000;
  const week = Math.floor(diff / oneWeek) + 1;
  return `${year}-${week}`;
};

// Save metrics for current week
export const saveBodyMetrics = async (metrics) => {
  try {
    const weekKey = getWeekKey();
    return await saveBodyMetricsForWeek(weekKey, metrics);
  } catch (error) {
    console.error('Error saving body metrics:', error);
    throw error;
  }
};

// Save metrics for a specific week
export const saveBodyMetricsForWeek = async (weekKey, metrics) => {
  try {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        weekKey,
        metrics
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error saving body metrics for week:', error);
    throw error;
  }
};

// Get all metrics
export const getAllBodyMetrics = async () => {
  try {
    const response = await fetch(API_BASE_URL);

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Convert array to object with weekKey as keys
    const metricsObject = {};
    data.metrics.forEach(item => {
      metricsObject[item.weekKey] = {
        submitted: true,
        date: item.date,
        metrics: item.metrics
      };
    });
    
    return metricsObject;
  } catch (error) {
    console.error('Error getting all body metrics:', error);
    throw error;
  }
};

// Get metrics for a specific week
export const getWeekMetrics = async (year, week) => {
  try {
    const weekKey = `${year}-${week}`;
    return await getMetricsByWeekKey(weekKey);
  } catch (error) {
    console.error('Error getting week metrics:', error);
    throw error;
  }
};

// Get metrics for a specific week by key
export const getMetricsByWeekKey = async (weekKey) => {
  try {
    const response = await fetch(`${API_BASE_URL}/${weekKey}`);

    if (response.status === 404) {
      return null; // No metrics for this week
    }

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return {
      submitted: true,
      date: data.date,
      metrics: data.metrics
    };
  } catch (error) {
    console.error('Error getting metrics by week key:', error);
    throw error;
  }
};

// Update metrics for a specific week
export const updateBodyMetricsForWeek = async (weekKey, metrics) => {
  try {
    const response = await fetch(`${API_BASE_URL}/${weekKey}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        metrics
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error updating body metrics for week:', error);
    throw error;
  }
};

// Get the latest metrics entry
export const getLatestMetrics = async () => {
  try {
    const allMetrics = await getAllBodyMetrics();
    let latestEntry = null;
    let latestDate = null;
    
    Object.entries(allMetrics).forEach(([weekKey, weekData]) => {
      const entryDate = new Date(weekData.date);
      if (!latestDate || entryDate > latestDate) {
        latestDate = entryDate;
        latestEntry = { weekKey, ...weekData };
      }
    });
    
    return latestEntry;
  } catch (error) {
    console.error('Error getting latest metrics:', error);
    throw error;
  }
};

// Check if a specific week already has metrics
export const hasMetricsForWeek = async (weekKey) => {
  try {
    const metrics = await getMetricsByWeekKey(weekKey);
    return !!metrics;
  } catch (error) {
    console.error('Error checking metrics for week:', error);
    return false;
  }
};

// Get all weeks that have metrics recorded
export const getWeeksWithMetrics = async () => {
  try {
    const allMetrics = await getAllBodyMetrics();
    return Object.keys(allMetrics).map(weekKey => {
      const [year, week] = weekKey.split('-').map(Number);
      return { year, week, weekKey };
    }).sort((a, b) => {
      if (a.year !== b.year) {
        return a.year - b.year;
      }
      return a.week - b.week;
    });
  } catch (error) {
    console.error('Error getting weeks with metrics:', error);
    return [];
  }
};

export default {
  getCurrentWeek,
  getWeekKey,
  saveBodyMetrics,
  saveBodyMetricsForWeek,
  updateBodyMetricsForWeek,
  getAllBodyMetrics,
  getWeekMetrics,
  getMetricsByWeekKey,
  getLatestMetrics,
  hasMetricsForWeek,
  getWeeksWithMetrics
};
