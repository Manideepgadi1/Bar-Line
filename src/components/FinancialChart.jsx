import React from 'react';
import Plot from 'react-plotly.js';

const FinancialChart = ({ data, selectedIndex }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
        <p className="text-lg">No data available. Please select an index to visualize the chart.</p>
      </div>
    );
  }

  // Prepare data for the chart
  const dates = data.map(d => d.date);
  const prices = data.map(d => d.price ?? null);
  const movingAvg = data.map(d => d.movingAvg ?? null);
  const normalizedAvg = data.map(d => d.normalizedAvg ?? null);
  const barColors = data.map(d => d.barColor || '#94a3b8');
  const hasMovingAverage = movingAvg.some(value => value !== null && !Number.isNaN(value));

  // Bar chart trace - showing actual price values (Y1 axis left)
  const barTrace = {
    x: dates,
    y: prices,
    type: 'bar',
    name: 'Price',
    marker: {
      color: barColors,
      line: {
        width: 0
      }
    },
    yaxis: 'y',
    opacity: 0.85,
    hovertemplate: '<b>%{x}</b><br>Price: %{y:,.2f}<extra></extra>',
  };

  // Moving average line trace (blue line on Y2 right - normalized 0-1)
  const avgTrace = {
    x: dates,
    y: normalizedAvg,
    type: 'scatter',
    mode: 'lines+markers',
    name: 'Avg',
    line: {
      color: '#3b82f6',
      width: 2.5,
    },
    marker: {
      color: '#3b82f6',
      size: 4,
      symbol: 'circle'
    },
    yaxis: 'y2',
    hovertemplate: '<b>%{x}</b><br>Avg: %{customdata:,.2f}<extra></extra>',
    customdata: movingAvg,
  };

  const layout = {
    title: {
      text: `${selectedIndex} - Price vs Avg`,
      font: {
        size: 18,
        color: '#1f2937',
        weight: 600
      },
      x: 0.5,
      xanchor: 'center'
    },
    autosize: true,
    height: 650,
    margin: { l: 70, r: 70, t: 80, b: 120 },
    hovermode: 'x unified',
    showlegend: true,
    legend: {
      x: 0.5,
      y: -0.15,
      xanchor: 'center',
      yanchor: 'top',
      orientation: 'h',
      bgcolor: 'rgba(255,255,255,0.8)',
      bordercolor: '#e5e7eb',
      borderwidth: 1
    },
    xaxis: {
      title: {
        text: '',
        font: {
          size: 12,
          color: '#6b7280'
        }
      },
      rangeslider: {
        visible: true,
        thickness: 0.08,
        bgcolor: '#f3f4f6',
        bordercolor: '#d1d5db',
        borderwidth: 1
      },
      type: 'date',
      showgrid: true,
      gridcolor: '#e5e7eb',
      tickformat: '%d-%m-%y',
      tickangle: -45,
      nticks: 20,
      fixedrange: false,
      constraintoward: 'center'
    },
    yaxis: {
      title: {
        text: 'Price',
        font: {
          color: '#1f2937',
          size: 12,
          weight: 500
        }
      },
      side: 'left',
      showgrid: true,
      gridcolor: '#e5e7eb',
      zeroline: true,
      zerolinecolor: '#d1d5db',
      zerolinewidth: 1,
      tickformat: ',.0f',
      fixedrange: false
    },
    yaxis2: {
      title: {
        text: 'Avg',
        font: {
          color: '#ef4444',
          size: 12,
          weight: 500
        }
      },
      overlaying: 'y',
      side: 'right',
      showgrid: false,
      zeroline: false,
      range: [0, 1],
      tickformat: '.1f',
      fixedrange: false
    },
    plot_bgcolor: '#ffffff',
    paper_bgcolor: '#fafafa',
    dragmode: 'pan',
    selectdirection: 'h'
  };

  const config = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['lasso2d', 'select2d', 'autoScale2d', 'resetScale2d'],
    modeBarButtonsToAdd: [],
    scrollZoom: false,
    doubleClick: 'reset',
    toImageButtonOptions: {
      format: 'png',
      filename: `${selectedIndex}_chart`,
      height: 800,
      width: 1400,
      scale: 2
    }
  };

  const traces = hasMovingAverage ? [barTrace, avgTrace] : [barTrace];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
      <Plot
        data={traces}
        layout={layout}
        config={config}
        style={{ width: '100%', height: '100%' }}
        useResizeHandler={true}
      />
    </div>
  );
};

export default FinancialChart;
