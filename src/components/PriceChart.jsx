import React, { useEffect, useMemo, useState } from 'react';
import Plot from 'react-plotly.js';

const YEAR_OPTIONS = [
  { label: '1 Year', value: 1 },
  { label: '2 Years', value: 2 },
  { label: '3 Years', value: 3 },
  { label: '4 Years', value: 4 },
  { label: '5 Years', value: 5 },
  { label: '10 Years', value: 10 },
  { label: 'All Years', value: null }
];

const PriceChart = ({ indexName }) => {
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedYears, setSelectedYears] = useState(null);

  useEffect(() => {
    if (!indexName) {
      setChartData([]);
      return;
    }

    let isMounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const yearsQuery = selectedYears ? `?years=${selectedYears}` : '';
        const response = await fetch(`http://localhost:5000/api/data/${encodeURIComponent(indexName)}${yearsQuery}`);
        if (!response.ok) {
          throw new Error('Failed to fetch chart data');
        }
        const result = await response.json();
        if (isMounted && result.success) {
          setChartData(result.data);
        }
      } catch (error) {
        console.error('Error fetching chart data:', error);
        if (isMounted) {
          setChartData([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [indexName, selectedYears]);

  const { dates, prices, rollingAvg, rollingAvgNormalized, profitTargetLine, xRange, yPriceRange } = useMemo(() => {
    if (!chartData.length) {
      return {
        dates: [],
        prices: [],
        rollingAvg: [],
        rollingAvgNormalized: [],
        profitTargetLine: [],
        xRange: undefined,
        yPriceRange: undefined
      };
    }

    const parsedDates = chartData.map(point => new Date(point.date));
    const isoDates = parsedDates.map(date => date.toISOString());
    const priceValues = chartData.map(point => point.price);
    const avgValues = chartData.map(point => point.threeYearAvg ?? null);
    const avgNormalizedValues = chartData.map(point => point.threeYearAvgNormalized ?? null);

    // Calculate 4-year forward profit percentage: Profit%(t) = ((Price(t+4yr) - Price(t)) / Price(t)) * 100
    const monthsForward = 48; // 4 years * 12 months
    const profitPercentageValues = priceValues.map((price, idx) => {
      if (idx + monthsForward < priceValues.length) {
        const futurePrice = priceValues[idx + monthsForward];
        return ((futurePrice - price) / price) * 100;
      }
      return null; // Hide profit line if not enough future data
    });

    const calcRange = values => {
      const valid = values.filter(value => typeof value === 'number' && !Number.isNaN(value));
      if (!valid.length) return undefined;
      const min = Math.min(...valid);
      const max = Math.max(...valid);
      const padding = (max - min || min || 1) * 0.05;
      return [Math.max(0, min - padding), max + padding];
    };

    const minTime = Math.min(...parsedDates.map(date => date.getTime()));
    const maxTime = Math.max(...parsedDates.map(date => date.getTime()));
    const timePadding = (maxTime - minTime || 1) * 0.02;
    const xRangeCalc = [
      new Date(minTime - timePadding).toISOString(),
      new Date(maxTime + timePadding).toISOString()
    ];

    return {
      dates: isoDates,
      prices: priceValues,
      rollingAvg: avgValues,
      rollingAvgNormalized: avgNormalizedValues,
      profitTargetLine: profitPercentageValues,
      xRange: xRangeCalc,
      yPriceRange: calcRange(priceValues)
    };
  }, [chartData]);

  const barColors = rollingAvgNormalized.map(value => {
    if (value === null || value === undefined) return '#cbd5f5';
    if (value >= 0.8) return '#22c55e';
    if (value >= 0.6) return '#65a30d';
    if (value >= 0.4) return '#eab308';
    if (value >= 0.2) return '#f97316';
    return '#ef4444';
  });

  const priceTrace = {
    x: dates,
    y: prices,
    type: 'scatter',
    mode: 'lines',
    name: '💰 Price',
    line: { color: '#3b82f6', width: 3 },
    yaxis: 'y',
    hovertemplate: '<b>Price</b>: ₹%{y:,.0f}<extra></extra>'
  };

  const avgTrace = {
    x: dates,
    y: rollingAvgNormalized,
    type: 'bar',
    name: '📊 3-Year Average',
    marker: {
      color: barColors,
      opacity: 0.8,
      line: { width: 0 }
    },
    text: rollingAvgNormalized.map(value => (typeof value === 'number' ? value.toFixed(2) : 'N/A')),
    hovertemplate: '<b>Avg (3y)</b>: %{y:.2f}<extra></extra>',
    yaxis: 'y2'
  };

  const profitPercentageTrace = {
    x: dates,
    y: profitTargetLine,
    type: 'scatter',
    mode: 'lines',
    name: '📈 Cumulative Profit %',
    line: { 
      color: '#10b981', 
      width: 3, 
      dash: 'dot'
    },
    yaxis: 'y3',
    hovertemplate: '<b>Profit</b>: %{y:.1f}%<extra></extra>'
  };

  const layout = {
    title: {
      text: `${indexName} — Price vs Avg Analysis`,
      font: { size: 22, weight: 'bold', color: '#1f2937', family: 'Inter, system-ui, sans-serif' }
    },
      autosize: true,
      height: window.innerWidth < 768 ? 500 : 600,
      margin: window.innerWidth < 768 
        ? { t: 60, b: 100, l: 60, r: 60 }
        : { t: 60, b: 80, l: 80, r: 80 },
      paper_bgcolor: '#ffffff',
      plot_bgcolor: '#fafafa',
      xaxis: {
        title: { text: 'Date (Last Trading Day of Month)', font: { size: 14, color: '#4b5563', weight: 600 } },
        type: 'date',
        range: xRange,
        showgrid: true,
        gridcolor: '#e5e7eb',
        gridwidth: 1,
        zeroline: false
      },
      yaxis: {
        title: { text: 'Price (₹)', font: { size: 14, color: '#4b5563', weight: 600 } },
        showgrid: true,
        gridcolor: '#e5e7eb',
        gridwidth: 1,
        range: yPriceRange,
        rangemode: 'nonnegative',
        tickformat: ',.0f',
        zeroline: false
      },
    yaxis2: {
      title: { text: '3-Year Average (Normalized)', font: { size: 14, color: '#4b5563', weight: 600 } },
      overlaying: 'y',
      side: 'right',
      showgrid: false,
      range: [0, 1],
      tickformat: ',.1f',
      zeroline: false,
      anchor: 'free',
      position: 0.97
    },
    yaxis3: {
      title: { text: 'Profit %', font: { size: 14, color: '#10b981', weight: 600 } },
      overlaying: 'y',
      side: 'right',
      showgrid: false,
      zeroline: true,
      zerolinecolor: '#9ca3af',
      zerolinewidth: 1,
      tickformat: '.0f',
      ticksuffix: '%',
      anchor: 'free',
      position: 1.0
    },
    showlegend: true,
    legend: {
      orientation: 'h', // horizontal legend
      x: 0.5, // center horizontally
      y: window.innerWidth < 768 ? -0.3 : -0.25, // more space on mobile
      xanchor: 'center',
      yanchor: 'top',
      font: { size: window.innerWidth < 768 ? 10 : 11 }, // smaller on mobile
    },
    hovermode: 'x unified',
    dragmode: window.innerWidth < 768 ? 'pan' : 'zoom', // pan mode for mobile
    touchmode: 'pinch' // enable pinch-to-zoom on mobile
  };

  const config = {
    responsive: true,
    displaylogo: false,
    displayModeBar: true,
    modeBarButtonsToRemove: [
      'toImage',
      'sendDataToCloud',
      'autoScale2d',
      'hoverClosestCartesian',
      'hoverCompareCartesian',
      'lasso2d',
      'select2d'
    ],
    modeBarButtonsToAdd: [],
    // Mobile-friendly settings
    scrollZoom: true,
    doubleClick: 'reset',
    showTips: false
  };

  const latestPrice = chartData.length > 0 ? chartData[chartData.length - 1].price : null;
  const oldestPrice = chartData.length > 0 ? chartData[0].price : null;
  const priceChange = latestPrice && oldestPrice ? ((latestPrice - oldestPrice) / oldestPrice * 100).toFixed(2) : null;

  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
      {/* Header Stats */}
      {chartData.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-6 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <p className="text-sm font-medium text-gray-500 mb-1">Latest Price</p>
              <p className="text-2xl font-bold text-gray-900">₹{latestPrice?.toLocaleString('en-IN')}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <p className="text-sm font-medium text-gray-500 mb-1">Period Change</p>
              <p className={`text-2xl font-bold ${priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {priceChange >= 0 ? '↗' : '↘'} {Math.abs(priceChange)}%
              </p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <p className="text-sm font-medium text-gray-500 mb-1">Data Points</p>
              <p className="text-2xl font-bold text-gray-900">{chartData.length}</p>
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="px-8 py-6 bg-gray-50 border-b border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2.5 rounded-lg shadow-md">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Time Period</p>
              <select
                value={selectedYears ?? ''}
                onChange={e => setSelectedYears(e.target.value ? Number(e.target.value) : null)}
                className="mt-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white font-medium text-gray-700 cursor-pointer hover:border-indigo-300 transition-all"
              >
                {YEAR_OPTIONS.map(option => (
                  <option key={option.label} value={option.value ?? ''}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>



          {isLoading && (
            <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full">
              <div className="animate-spin rounded-full h-5 w-5 border-3 border-blue-600 border-t-transparent" />
              <span className="text-blue-700 font-medium">Updating chart...</span>
            </div>
          )}
        </div>
      </div>

      {/* Chart Area */}
      <div className="p-8">
        {!chartData.length && !isLoading ? (
          <div className="text-center py-20">
            <div className="inline-block p-6 bg-gray-100 rounded-full mb-4">
              <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <p className="text-xl text-gray-500 font-medium">No chart data available</p>
            <p className="text-sm text-gray-400 mt-2">Select an index to view analytics</p>
          </div>
        ) : (
          <Plot
            data={[avgTrace, priceTrace, profitPercentageTrace]}
            layout={layout}
            config={config}
            style={{ width: '100%', height: '100%' }}
            useResizeHandler
          />
        )}
      </div>
    </div>
  );
};

export default PriceChart;
