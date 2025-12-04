import pandas as pd
from sqlalchemy import create_engine
from datetime import datetime
import os

# Database configuration
# Use SQLite if PostgreSQL not available
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./financial_dashboard.db"  # SQLite: no installation needed
    # "postgresql://postgres:postgres@localhost:5432/financial_dashboard"  # PostgreSQL: uncomment when ready
)

# CSV file path
CSV_PATH = os.path.join(os.path.dirname(__file__), 'data', 'Latest_Indices_rawdata_14112025.csv')

def parse_date(date_str):
    """Parse DD/MM/YY format to datetime"""
    try:
        day, month, year = date_str.split('/')
        year = int(year)
        year = 1900 + year if year >= 70 else 2000 + year
        return datetime(year, int(month), int(day))
    except:
        return None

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
        return '#22c55e'
    elif normalized_value >= 0.5:
        return '#84cc16'
    elif normalized_value >= 0.25:
        return '#eab308'
    elif normalized_value >= 0.1:
        return '#f97316'
    else:
        return '#ef4444'

def migrate_csv_to_postgres():
    """Migrate CSV data to PostgreSQL database"""
    
    print("🚀 Starting CSV to PostgreSQL migration...")
    
    # Load CSV
    print(f"📂 Loading CSV from: {CSV_PATH}")
    df = pd.read_csv(CSV_PATH)
    print(f"✅ Loaded {len(df)} records")
    
    # Get indices
    indices = [col for col in df.columns if col.upper() != 'DATE']
    print(f"📈 Found {len(indices)} indices")
    
    # Create database connection
    print(f"🔌 Connecting to PostgreSQL...")
    engine = create_engine(DATABASE_URL)
    
    # Clear existing data
    print("🗑️  Clearing existing data...")
    from sqlalchemy import text
    with engine.connect() as conn:
        conn.execute(text("DROP TABLE IF EXISTS price_data"))
        conn.execute(text("DROP TABLE IF EXISTS indices"))
        conn.commit()
    
    # Create tables
    print("📋 Creating tables...")
    from main import Base
    Base.metadata.create_all(bind=engine)
    
    # Insert indices
    print("💾 Inserting indices...")
    indices_df = pd.DataFrame({'name': indices})
    indices_df.to_sql('indices', engine, if_exists='append', index=False)
    print(f"✅ Inserted {len(indices)} indices")
    
    # Process each index
    print("🔄 Processing price data...")
    all_records = []
    
    for idx, index_name in enumerate(indices, 1):
        print(f"  [{idx}/{len(indices)}] Processing {index_name}...", end='\r')
        
        # Filter valid data
        valid_data = df[df[index_name].notna()].copy()
        valid_data = valid_data[valid_data['DATE'].notna()].copy()
        
        # Parse dates
        valid_data['parsed_date'] = valid_data['DATE'].apply(parse_date)
        valid_data = valid_data[valid_data['parsed_date'].notna()].copy()
        
        # Sort by date
        valid_data = valid_data.sort_values('parsed_date')
        
        # Group by month and keep last trading date
        valid_data['month_year'] = valid_data['parsed_date'].dt.to_period('M')
        monthly_data = valid_data.groupby('month_year').last().reset_index()
        monthly_data = monthly_data.sort_values('parsed_date')
        
        # Calculate prices
        monthly_data['price'] = monthly_data[index_name].astype(float)
        
        # Calculate 3-month moving average
        monthly_data['moving_avg'] = monthly_data['price'].rolling(window=3, min_periods=1).mean()
        
        # Normalize moving averages for color coding
        normalized_avg = normalize_series(monthly_data['moving_avg'].fillna(0))
        
        # Assign colors based on moving average
        monthly_data['bar_color'] = normalized_avg.apply(assign_bar_color)
        monthly_data['normalized_avg'] = normalized_avg
        
        # Prepare records
        for _, row in monthly_data.iterrows():
            all_records.append({
                'index_name': index_name,
                'date': row['parsed_date'].date(),
                'original_date': row['DATE'],
                'price': float(row['price']),
                'moving_avg': float(row['moving_avg']) if pd.notna(row['moving_avg']) else None,
                'normalized_avg': float(row['normalized_avg']) if pd.notna(row['normalized_avg']) else None,
                'bar_color': row['bar_color']
            })
    
    print(f"\n💾 Inserting {len(all_records)} price records...")
    records_df = pd.DataFrame(all_records)
    records_df.to_sql('price_data', engine, if_exists='append', index=False)
    
    print("\n✅ Migration completed successfully!")
    print(f"📊 Total records inserted: {len(all_records)}")
    print(f"📈 Indices count: {len(indices)}")
    print(f"🎯 Average records per index: {len(all_records) // len(indices)}")

if __name__ == "__main__":
    migrate_csv_to_postgres()
