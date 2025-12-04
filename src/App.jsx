import React, { useState, useEffect } from 'react';
import IndexSelector from './components/IndexSelector';
import PriceChart from './components/PriceChart';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [indices, setIndices] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState('');
  const [isLoadingIndices, setIsLoadingIndices] = useState(true);

  // Fetch indices on mount
  useEffect(() => {
    fetchIndices();
  }, []);

  const fetchIndices = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/indices`);
      const result = await response.json();
      if (result.success) {
        setIndices(result.indices);
      }
    } catch (error) {
      console.error('Error fetching indices:', error);
      alert('Backend not available. Please ensure it is running on port 5000.');
    } finally {
      setIsLoadingIndices(false);
    }
  };

  const handleIndexChange = (indexName) => {
    setSelectedIndex(indexName);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
                <span className="text-5xl">📊</span>
                Financial Dashboard
              </h1>
              <p className="text-blue-100 mt-2 text-lg font-medium">Advanced Price Analytics & Market Intelligence</p>
            </div>
            <div className="hidden md:flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
              <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-white text-sm font-medium">Live Data</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <IndexSelector
          indices={indices}
          selectedIndex={selectedIndex}
          onChange={handleIndexChange}
          isLoading={isLoadingIndices}
        />

        {selectedIndex && (
          <PriceChart indexName={selectedIndex} />
        )}
      </main>
    </div>
  );
}

export default App;
