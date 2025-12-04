# Financial Dashboard - Python Flask Backend

## Setup Instructions

### Prerequisites
- Python 3.11+ installed
- pip package manager

### Installation

1. **Install Python dependencies:**
```powershell
cd d:\Bar-Line\backend
pip install -r requirements.txt
```

Or install packages individually:
```powershell
pip install flask==3.0.0 flask-cors==4.0.0 pandas==2.1.4
```

2. **Verify CSV file exists:**
Ensure `backend/data/Latest_Indices_rawdata_14112025.csv` is present

### Running the Backend

**Start Flask server:**
```powershell
cd d:\Bar-Line\backend
python server.py
```

Server will start on: `http://localhost:5000`

### API Endpoints

- `GET /api/indices` - Returns list of 126 available indices
- `GET /api/data/<index_name>` - Returns monthly aggregated data for specific index
- `GET /health` - Health check endpoint

### Example API Response

```json
{
  "success": true,
  "indexName": "NIFTY 50",
  "data": [
    {
      "date": "2005-08-31",
      "originalDate": "31/08/05",
      "price": 2801.99,
      "movingAvg": 2801.99,
      "normalizedPrice": 0.123,
      "normalizedAvg": 0.134,
      "barColor": "#ef4444"
    }
  ],
  "count": 244
}
```

### Key Features

- **Monthly Aggregation**: Automatically extracts last trading date of each month (28-31)
- **Moving Average**: 20-period moving average calculation
- **Color Coding**: Bar colors based on normalized price values
- **Date Handling**: Converts DD/MM/YY to YYYY-MM-DD ISO format
- **Pandas Processing**: Efficient data processing with pandas DataFrames

### Technology Stack

- **Flask 3.0** - Python web framework
- **Flask-CORS 4.0** - Cross-origin resource sharing
- **Pandas 2.1** - Data manipulation and analysis
- **Python 3.11** - Programming language

### Troubleshooting

**Port already in use:**
```powershell
# Find and kill process on port 5000
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process -Force
```

**CSV not loading:**
- Check file path: `backend/data/Latest_Indices_rawdata_14112025.csv`
- Verify CSV format: First column should be "DATE" in DD/MM/YY format

**Dependencies not installing:**
- Upgrade pip: `python -m pip install --upgrade pip`
- Use virtual environment (recommended)

### Frontend Integration

No changes needed! Frontend continues to call:
- `http://localhost:5000/api/indices`
- `http://localhost:5000/api/data/NIFTY%2050`

Same API contract as Node.js version.
