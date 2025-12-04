from flask import Flask, jsonify
from flask_cors import CORS
import pandas as pd
import os
from datetime import datetime
from typing import List

app = Flask(__name__)
CORS(app)

# Configuration
MOVING_AVG_PERIOD = 20
CSV_PATH = os.path.join(os.path.dirname(__file__), 'data', 'Latest_Indices_rawdata_14112025.csv')

# Global variables
csv_data: pd.DataFrame = pd.DataFrame()
indices: List[str] = []

def load_csv():
    """Load CSV file on startup"""
    global csv_data, indices
    try:
        csv_data = pd.read_csv(CSV_PATH)
        # Get all column names except DATE
        indices = [col for col in csv_data.columns if col.upper() != 'DATE']
        indices.sort()
        print(f'✅ CSV loaded successfully')
        print(f'📊 Found {len(csv_data)} records')
        print(f'📈 Found {len(indices)} indices')
        print(f'📋 Sample indices: {", ".join(indices[:5])}')
    except Exception as e:
        print(f'❌ Error loading CSV: {str(e)}')
        csv_data = pd.DataFrame()
        indices = []

def calculate_moving_average(values, period=MOVING_AVG_PERIOD):
    """Calculate moving average"""
    return values.rolling(window=period, min_periods=1).mean()

def normalize_series(series):
    """Normalize series to 0-1 range"""
    min_val = series.min()
    max_val = series.max()
    if max_val == min_val:
        return pd.Series([0.5] * len(series))
    return (series - min_val) / (max_val - min_val)

def assign_bar_color(normalized_value):
    """Assign color based on normalized value"""
    if pd.isna(normalized_value):
        return '#94a3b8'
    if normalized_value >= 0.75:
        return '#22c55e'  # Green - high values
    elif normalized_value >= 0.5:
        return '#84cc16'  # Light green
    elif normalized_value >= 0.25:
        return '#eab308'  # Yellow
    elif normalized_value >= 0.1:
        return '#f97316'  # Orange
    else:
        return '#ef4444'  # Red - low values

def parse_date(date_str):
    """Parse DD/MM/YY format to datetime"""
    try:
        day, month, year = date_str.split('/')
        year = int(year)
        year = 1900 + year if year >= 70 else 2000 + year
        return datetime(year, int(month), int(day))
    except:
        return None

# Load CSV on startup
load_csv()

@app.route('/api/indices', methods=['GET'])
def get_indices():
    """Get list of all available indices"""
    return jsonify({
        'success': True,
        'indices': indices,
        'count': len(indices)
    })

@app.route('/api/data/<index_name>', methods=['GET'])
def get_index_data(index_name):
    """Get data for a specific index"""
    try:
        # Check if index exists
        if not indices or index_name not in indices:
            return jsonify({
                'success': False,
                'error': f'Index "{index_name}" not found'
            }), 404
        if csv_data.empty:
            return jsonify({
                'success': False,
                'error': 'No CSV data loaded'
            }), 503
        
        # Filter valid rows
        valid_data = csv_data[csv_data[index_name].notna()].copy()
        valid_data = valid_data[valid_data['DATE'].notna()].copy()
        
        # Parse dates
        valid_data['parsed_date'] = valid_data['DATE'].apply(parse_date)
        valid_data = valid_data[valid_data['parsed_date'].notna()].copy()
        
        # Sort by date
        valid_data = valid_data.sort_values('parsed_date')
        
        # Group by month-year and keep last trading date of each month
        valid_data['month_year'] = valid_data['parsed_date'].dt.to_period('M')
        monthly_data = valid_data.groupby('month_year').last().reset_index()
        
        # Sort by date again
        monthly_data = monthly_data.sort_values('parsed_date')
        
        # Extract prices
        monthly_data['price'] = monthly_data[index_name].astype(float)
        
        # Calculate moving average
        monthly_data['movingAvg'] = calculate_moving_average(monthly_data['price'], MOVING_AVG_PERIOD)
        
        # Normalize for colors
        normalized_prices = normalize_series(monthly_data['price'])
        normalized_avg = normalize_series(monthly_data['movingAvg'])
        
        # Assign colors
        monthly_data['barColor'] = normalized_prices.apply(assign_bar_color)
        monthly_data['normalizedPrice'] = normalized_prices
        monthly_data['normalizedAvg'] = normalized_avg
        
        # Format output
        result = []
        for _, row in monthly_data.iterrows():
            result.append({
                'date': row['parsed_date'].strftime('%Y-%m-%d'),
                'originalDate': row['DATE'],
                'price': float(row['price']),
                'movingAvg': float(row['movingAvg']) if pd.notna(row['movingAvg']) else None,
                'normalizedPrice': float(row['normalizedPrice']) if pd.notna(row['normalizedPrice']) else None,
                'normalizedAvg': float(row['normalizedAvg']) if pd.notna(row['normalizedAvg']) else None,
                'barColor': row['barColor']
            })
        
        return jsonify({
            'success': True,
            'indexName': index_name,
            'data': result,
            'count': len(result)
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'message': 'Financial Dashboard Backend API (Python Flask)',
        'dataLoaded': len(csv_data) > 0 if csv_data is not None else False,
        'indicesCount': len(indices)
    })

if __name__ == '__main__':
    print('🚀 Backend server starting on http://localhost:5000')
    print('📡 API endpoints:')
    print('   GET /api/indices - Get list of indices')
    print('   GET /api/data/:indexName - Get data for specific index')
    print('   GET /health - Health check')
    app.run(host='localhost', port=5000, debug=True)
