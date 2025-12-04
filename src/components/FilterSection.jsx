import React, { useState } from 'react';

const FilterCard = ({ title, value, onChange, options }) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 flex flex-col items-center justify-center min-w-[160px] border border-gray-200 hover:shadow-lg transition-shadow">
      <label className="text-sm font-bold text-gray-700 mb-3 text-center">
        {title}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 bg-white border-2 border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer hover:border-blue-400 transition-colors"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
};

const FilterSection = ({ selectedIndex, onIndexChange, indices, isLoading, filters, onFilterChange }) => {
  return (
    <div className="mb-6">
      {/* Filters Row */}
      <div className="bg-gray-50 p-6 rounded-lg mb-4">
        <div className="flex flex-wrap gap-4 justify-center items-center">
          <FilterCard
            title="Duration"
            value={filters.duration}
            onChange={(val) => onFilterChange('duration', val)}
            options={['3M', '6M', '1Y', '3Y', '5Y', 'All']}
          />
          <FilterCard
            title="Type"
            value={filters.type}
            onChange={(val) => onFilterChange('type', val)}
            options={['Monthly', 'Quarterly', 'Yearly']}
          />
          <FilterCard
            title="Broad"
            value={filters.broad}
            onChange={(val) => onFilterChange('broad', val)}
            options={['N50', 'N100', 'N200', 'N500', 'All']}
          />
          <FilterCard
            title="Sectoral"
            value={filters.sectoral}
            onChange={(val) => onFilterChange('sectoral', val)}
            options={['Choose one', 'Banking', 'IT', 'Pharma', 'Auto', 'FMCG', 'Energy']}
          />
          <FilterCard
            title="Strategy"
            value={filters.strategy}
            onChange={(val) => onFilterChange('strategy', val)}
            options={['Choose one', 'Value', 'Growth', 'Momentum', 'Quality']}
          />
          <FilterCard
            title="Thematic"
            value={filters.thematic}
            onChange={(val) => onFilterChange('thematic', val)}
            options={['Choose one', 'ESG', 'Infrastructure', 'Digital', 'Manufacturing']}
          />
        </div>
      </div>

      {/* Index Selector */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg shadow-md">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Select Index
            </label>
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading indices...</span>
              </div>
            ) : (
              <select
                value={selectedIndex}
                onChange={(e) => onIndexChange(e.target.value)}
                className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition-all hover:border-blue-400"
              >
                <option value="">-- Select an Index --</option>
                {indices.map((index) => (
                  <option key={index} value={index}>
                    {index}
                  </option>
                ))}
              </select>
            )}
            
            {selectedIndex && (
              <div className="mt-4 p-3 bg-blue-50 rounded-md border border-blue-200">
                <p className="text-sm text-blue-800">
                  <strong>Selected:</strong> {selectedIndex}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterSection;
