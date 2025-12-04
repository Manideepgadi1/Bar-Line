from main import SessionLocal, PriceData
from collections import deque

db = SessionLocal()
data = db.query(PriceData).filter(PriceData.index_name == 'N50').order_by(PriceData.date).all()

print(f'Total N50 records: {len(data)}')
print('\nSample of last 20 records from database:')
print('Date\t\tPrice\tMoving Avg (stored)')
for row in data[-20:]:
    print(f'{row.date.strftime("%d-%m-%y")}\t{row.price}\t{row.moving_avg if row.moving_avg else "None"}')

# Calculate rolling average like the API does
print('\n\nCalculating 36-month rolling average:')
window = deque()
window_sum = 0.0
window_size = 36

print('Date\t\tPrice\tCalculated 36-month Avg')
for i, row in enumerate(data):
    window.append(row.price)
    window_sum += row.price
    if len(window) > window_size:
        oldest = window.popleft()
        window_sum -= oldest
    
    avg_value = None
    if len(window) == window_size:
        avg_value = round(float(window_sum / window_size), 2)
    
    # Print last 20 records
    if i >= len(data) - 20:
        print(f'{row.date.strftime("%d-%m-%y")}\t{row.price}\t{avg_value if avg_value else "N/A"}')

db.close()
