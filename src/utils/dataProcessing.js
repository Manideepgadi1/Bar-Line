import Papa from 'papaparse';

/**
 * Calculate moving average
 * @param {Array} data - Array of price values
 * @param {number} period - Moving average period (default: 20)
 * @returns {Array} Array of moving average values
 */
export const calculateMovingAverage = (data, period = 20) => {
  const result = [];
  
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(null);
    } else {
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += data[i - j];
      }
      result.push(sum / period);
    }
  }
  
  return result;
};

/**
 * Calculate percentage change
 * @param {Array} data - Array of price values
 * @returns {Array} Array of percentage change values
 */
export const calculatePercentageChange = (data) => {
  const result = [0]; // First value has no previous reference
  
  for (let i = 1; i < data.length; i++) {
    const change = ((data[i] - data[i - 1]) / data[i - 1]) * 100;
    result.push(change);
  }
  
  return result;
};

/**
 * Assign color to bars based on return value
 * @param {number} value - Percentage change value
 * @returns {string} Color code
 */
export const assignBarColor = (value) => {
  if (value >= 2) return '#22c55e'; // Green - very high
  if (value >= 0) return '#eab308'; // Yellow - medium positive
  if (value >= -2) return '#f97316'; // Orange - low negative
  return '#ef4444'; // Red - very negative
};

/**
 * Parse CSV file
 * @param {File} file - CSV file object
 * @returns {Promise} Promise resolving to parsed data
 */
export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve(results.data);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};

/**
 * Process raw data from backend into chart-ready format
 * @param {Array} rawData - Data from backend API (already has date and price)
 * @param {number} maPeriod - Moving average period
 * @returns {Array} Processed data array
 */
export const processChartData = (rawData, maPeriod = 20) => {
  if (!rawData || rawData.length === 0) {
    return [];
  }
  
  // Data already comes formatted from backend with date and price
  const cleanData = rawData
    .filter(row => row.date && row.price)
    .map(row => ({
      date: row.date,
      price: row.price,
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  
  if (cleanData.length === 0) {
    return [];
  }
  
  // Calculate moving average
  const prices = cleanData.map(d => d.price);
  const movingAvgs = calculateMovingAverage(prices, maPeriod);
  
  // Calculate percentage change
  const percentChanges = calculatePercentageChange(prices);
  
  // Combine all data
  const processedData = cleanData.map((row, index) => ({
    date: row.date,
    price: row.price,
    movingAvg: movingAvgs[index],
    percentChange: percentChanges[index],
    barColor: assignBarColor(percentChanges[index]),
  }));
  
  return processedData;
};

/**
 * Filter data based on duration
 * @param {Array} data - Processed chart data
 * @param {string} duration - Duration filter value
 * @returns {Array} Filtered data
 */
const parseDMYDate = (value) => {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return value;
  }

  if (typeof value === 'number') {
    return new Date(value);
  }

  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim();
  const separator = normalized.includes('/') ? '/' : normalized.includes('-') ? '-' : null;
  if (!separator) {
    return null;
  }

  const parts = normalized.split(separator);
  if (parts.length < 3) {
    return null;
  }

  let [dayPart, monthPart, yearPart] = parts;

  // Handle YYYY/MM/DD inputs if present
  if (dayPart.length === 4) {
    const [year, month, day] = [Number(dayPart), Number(monthPart), Number(yearPart)];
    if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year)) {
      return null;
    }
    return new Date(year, month - 1, day);
  }

  const day = Number(dayPart);
  const month = Number(monthPart);
  let year = Number(yearPart);

  if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year)) {
    return null;
  }

  // Normalize 2-digit years to 2000-series by default
  if (year < 100) {
    year += year >= 70 ? 1900 : 2000;
  }

  return new Date(year, month - 1, day);
};

export const filterByDuration = (data, duration) => {
  if (!Array.isArray(data) || data.length === 0 || duration === 'All' || !duration) {
    return data;
  }
  
  // Backend now sends ISO dates (YYYY-MM-DD), parse them directly
  const parsedDates = data.map(row => ({
    ...row,
    parsedDate: new Date(row.date)
  })).filter(item => !isNaN(item.parsedDate.getTime()));
  
  if (parsedDates.length === 0) {
    return data;
  }
  
  // Sort by parsed date to find the true latest
  parsedDates.sort((a, b) => a.parsedDate - b.parsedDate);
  const latestDate = parsedDates[parsedDates.length - 1].parsedDate;
  const startDate = new Date(latestDate);
  
  switch (duration) {
    case '1M':
      startDate.setMonth(startDate.getMonth() - 1);
      break;
    case '3M':
      startDate.setMonth(startDate.getMonth() - 3);
      break;
    case '6M':
      startDate.setMonth(startDate.getMonth() - 6);
      break;
    case '1Y':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
    case '3Y':
      startDate.setFullYear(startDate.getFullYear() - 3);
      break;
    case '5Y':
      startDate.setFullYear(startDate.getFullYear() - 5);
      break;
    case 'YTD': {
      const year = latestDate.getFullYear();
      startDate.setFullYear(year, 0, 1);
      startDate.setHours(0, 0, 0, 0);
      break;
    }
    default:
      return data;
  }
  
  startDate.setHours(0, 0, 0, 0);
  
  return data.filter(row => {
    const rowDate = new Date(row.date);
    return !isNaN(rowDate.getTime()) && rowDate >= startDate;
  });
};
