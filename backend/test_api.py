import requests
from datetime import datetime

# Test with the API
test_cases = [
    ('28-07-24', 36459.6, 0.22),
    ('29-09-24', 38731, 0.41),
    ('27-10-24', 36191.8, 0.6),
    ('29-12-24', 35343.9, 0.54),
    ('26-01-25', 34442.9, 0.74),
]

print("Testing updated API against reference data")
print("="*80)

try:
    response = requests.get('http://localhost:5000/api/data/NIFTY%2050')
    if response.status_code == 200:
        result = response.json()
        data = result['data']
        
        print(f"\nTotal records: {len(data)}")
        print("\nComparing with reference:")
        print("-"*80)
        
        for ref_date_str, ref_price, ref_avg in test_cases:
            ref_date = datetime.strptime(ref_date_str, '%d-%m-%y')
            
            # Find closest date
            closest = None
            min_diff = float('inf')
            
            for point in data:
                point_date = datetime.strptime(point['date'], '%Y-%m-%d')
                diff = abs((point_date - ref_date).days)
                if diff < min_diff:
                    min_diff = diff
                    closest = point
            
            if closest:
                db_date = datetime.strptime(closest['date'], '%Y-%m-%d').strftime('%d-%m-%y')
                db_price = closest['price']
                db_avg = closest['threeYearAvgNormalized']
                
                diff_avg = abs(db_avg - ref_avg) if db_avg else None
                match = "✓" if diff_avg and diff_avg < 0.15 else "✗"
                
                print(f"\n{ref_date_str} → DB: {db_date}")
                print(f"  Price: {db_price:.1f} (ref: {ref_price})")
                print(f"  Avg:   {db_avg:.2f} (ref: {ref_avg}) diff: {diff_avg:.2f if diff_avg else 'N/A'} {match}")
        
        print("\n" + "="*80)
        print("\nLast 5 records from API:")
        for point in data[-5:]:
            date = datetime.strptime(point['date'], '%Y-%m-%d').strftime('%d-%m-%y')
            print(f"{date}: Price={point['price']:.1f}, Avg={point['threeYearAvgNormalized']:.2f}")
            
    else:
        print(f"API error: {response.status_code}")
        
except Exception as e:
    print(f"Error: {e}")
    print("\nMake sure backend is running on http://localhost:5000")
