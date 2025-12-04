import React from 'react';

const IndexSelector = ({ indices, selectedIndex, onChange, isLoading }) => {
  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-8 transform transition-all hover:shadow-2xl">
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-xl shadow-lg">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <div>
          <label className="block text-lg font-bold text-gray-900">
            Select Market Index
          </label>
          <p className="text-sm text-gray-500 mt-0.5">Choose an index to analyze</p>
        </div>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
          <span className="ml-3 text-gray-600 font-medium">Loading indices...</span>
        </div>
      ) : (
        <select
          value={selectedIndex}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-5 py-4 text-lg border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-gray-50 hover:bg-white transition-all cursor-pointer font-medium text-gray-700"
        >
          <option value="">🔍 Select an Index</option>
          {indices.map((index) => (
            <option key={index} value={index}>
              📈 {index}
            </option>
          ))}
        </select>
      )}
    </div>
  );
};

export default IndexSelector;
