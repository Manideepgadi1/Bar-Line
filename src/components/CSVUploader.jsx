import React, { useRef } from 'react';

const CSVUploader = ({ onDataLoaded, maPeriod, onMAPeriodChange }) => {
  const fileInputRef = useRef(null);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      onDataLoaded(file);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold shadow-md"
          >
            Upload CSV File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="hidden"
          />
          <span className="text-sm text-gray-500">
            Upload your financial data CSV file
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-gray-700">
            Moving Average Period:
          </label>
          <input
            type="number"
            min="5"
            max="200"
            value={maPeriod}
            onChange={(e) => onMAPeriodChange(parseInt(e.target.value) || 20)}
            className="w-20 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-500">days</span>
        </div>
      </div>
      
      <div className="mt-4 p-4 bg-blue-50 rounded-md border border-blue-200">
        <p className="text-sm text-blue-800">
          <strong>CSV Format:</strong> Your CSV file should contain at least two columns:
          a date column (e.g., "Date", "Time") and a price column (e.g., "Price", "Close", "Value").
        </p>
      </div>
    </div>
  );
};

export default CSVUploader;
