from main import SessionLocal, PriceData
from collections import deque
from datetime import datetime

db = SessionLocal()

# Get NIFTY 50 data (likely what N50 refers to)
data = db.query(PriceData).filter(PriceData.index_name == 'NIFTY 50').order_by(PriceData.date).all()

print(f'Total NIFTY 50 records: {len(data)}')
print('\nComparing with your N50 reference data:')
print('='*80)

# Your reference dates
reference_dates = [
    ('26-01-14', 8201.5, 0.97),
    ('29-12-24', 35343.9, 0.54),
    ('26-01-25', 34442.9, 0.74),
    ('16-11-25', 38366.9, 0.52)
]

for ref_date_str, ref_price, ref_avg in reference_dates:
    # Parse reference date
    ref_date = datetime.strptime(ref_date_str, '%d-%m-%y').date()
    
    # Find matching record in database
    matching = [row for row in data if row.date == ref_date]
    
    if matching:
        db_price = matching[0].price
        print(f'\n{ref_date_str}:')
        print(f'  Reference Price: {ref_price}')
        print(f'  Database Price:  {db_price}')
        print(f'  Match: {"✓" if abs(db_price - ref_price) < 1 else "✗"}')
        print(f'  Reference Avg (normalized): {ref_avg}')
    else:
        print(f'\n{ref_date_str}: NOT FOUND in database')

print('\n\nCalculating rolling average and normalization for recent months:')
print('='*80)

# Calculate like the API does
window = deque()
window_sum = 0.0
window_size = 36
rolling_avgs = []

for row in data:
    window.append(row.price)
    window_sum += row.price
    if len(window) > window_size:
        oldest = window.popleft()
        window_sum -= oldest
    
    avg_value = None
    if len(window) == window_size:
        avg_value = round(float(window_sum / window_size), 2)
    
    rolling_avgs.append((row.date, row.price, avg_value))

# Normalize
valid_avgs = [avg for _, _, avg in rolling_avgs if avg is not None]
if valid_avgs:
    min_avg = min(valid_avgs)
    max_avg = max(valid_avgs)
    denominator = (max_avg - min_avg) or 1
    
    print(f'\nNormalization range: {min_avg} to {max_avg}')
    print('\nLast 10 records:')
    print('Date\t\tPrice\t\t36-Month Avg\tNormalized')
    for date, price, avg in rolling_avgs[-10:]:
        if avg:
            norm = round((avg - min_avg) / denominator, 2)
            print(f'{date.strftime("%d-%m-%y")}\t{price:.1f}\t\t{avg:.1f}\t\t{norm}')

db.close()
