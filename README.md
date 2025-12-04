# Financial Dashboard

A fully responsive interactive financial dashboard with **separate frontend and backend**. The backend serves CSV data via REST API, and the frontend displays interactive charts for selected indices.

**Architecture:**
- **Backend**: Node.js + Express (Port 5000) - Serves CSV data
- **Frontend**: React + Vite (Port 3000) - Interactive charts with Plotly.js

## Features

- **📊 Interactive Chart**: Plotly.js-powered chart with:
  - Color-coded bar chart for returns (green/yellow/orange/red)
  - Blue line chart for price visualization
  - Red line chart for moving average
  - Dual Y-axes (price/return on left, normalized MA on right)
  - Range slider for time window selection
  - Interactive tooltips

- **🎛️ Dynamic Filters**: Six card-style dropdown filters:
  - Duration (1M, 3M, 6M, 1Y, 3Y, 5Y, YTD, All)
  - Type (Equity, Debt, Hybrid, Commodity)
  - Broad (Large Cap, Mid Cap, Small Cap, Multi Cap)
  - Sectoral (Banking, IT, Pharma, Auto, Energy, FMCG)
  - Strategy (Value, Growth, Momentum, Dividend, Quality)
  - Thematic (ESG, Infrastructure, Consumption, Digital, Manufacturing)

- **📁 CSV Upload**: Easy CSV file upload with automatic parsing
- **📈 Data Processing**: Automatic calculation of:
  - Moving averages (customizable period)
  - Percentage change
  - Color assignment based on return ranges
- **📱 Fully Responsive**: Works seamlessly on desktop, tablet, and mobile
- **✨ Clean Modern UI**: Built with Tailwind CSS

## Project Structure

```
Bar-Line/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── components/
│   │   ├── FilterSection.jsx
│   │   ├── FinancialChart.jsx
│   │   └── CSVUploader.jsx
│   └── utils/
│       └── dataProcessing.js
└── README.md
```

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation & Setup

### Step 1: Install Dependencies

```powershell
cd d:\Bar-Line
npm install
```

### Step 2: Run the Development Server

```powershell
npm run dev
```

The application will automatically open in your browser at `http://localhost:3000`.

## How to Add Your CSV File

### Step 1: Place CSV in Backend

1. **Copy your CSV file** to the backend data folder:
   ```powershell
   Copy-Item "C:\Users\manid\Downloads\Latest_Indices_rawdata_14112025.csv" -Destination "d:\Bar-Line\backend\data\Latest_Indices_rawdata_14112025.csv"
   ```

### CSV Format Requirements

Your CSV should have columns for:
- **Index/Name/Symbol**: To identify different indices
- **Date/Time**: For time series data
- **Price/Close/Value**: For price data

Example CSV format:

```csv
Index,Date,Price
NIFTY 50,2024-01-01,21500.25
NIFTY 50,2024-01-02,21600.30
SENSEX,2024-01-01,71000.50
SENSEX,2024-01-02,71200.75
...
```

### Step 2: Use the Dashboard

1. **Select an index** from the dropdown
2. **View yearly data** automatically displayed in the chart
3. **Adjust Moving Average Period** if needed
4. **Interact with the chart**:
   - Hover over data points for details
   - Use the range slider to zoom
   - Toggle legend items

## Customization

### Adjust Moving Average Period

Use the input field in the CSV uploader section to change the moving average period (5-200 days).

### Modify Color Thresholds

Edit `src/utils/dataProcessing.js` in the `assignBarColor` function:

```javascript
export const assignBarColor = (value) => {
  if (value >= 2) return '#22c55e'; // Green - very high
  if (value >= 0) return '#eab308'; // Yellow - medium positive
  if (value >= -2) return '#f97316'; // Orange - low negative
  return '#ef4444'; // Red - very negative
};
```

### Add More Filter Options

Edit `src/components/FilterSection.jsx` to add or modify filter options in the dropdown arrays.

## Build for Production

To create a production build:

```powershell
npm run build
```

The optimized files will be in the `dist/` folder.

To preview the production build:

```powershell
npm run preview
```

## Technologies Used

- **React 18**: UI library
- **Vite**: Build tool and dev server
- **Plotly.js**: Interactive charting library
- **Tailwind CSS**: Utility-first CSS framework
- **Papa Parse**: CSV parsing library

## Troubleshooting

### Chart not displaying
- Ensure your CSV file has the correct format
- Check browser console for errors
- Verify date and price columns are properly named

### Filters not working
- Duration filter works immediately
- Other filters require metadata columns in your CSV

### Installation issues
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Ensure you're using Node.js v16 or higher

## Support

For issues or questions, check:
- Browser console for error messages
- CSV file format matches requirements
- All dependencies installed correctly

## License

MIT License - feel free to use and modify as needed.
