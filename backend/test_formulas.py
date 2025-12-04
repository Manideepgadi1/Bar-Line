from main import SessionLocal, PriceData
from collections import deque
from datetime import datetime

# Reference sample to test against
test_cases = [
    ('26-01-25', 34442.9, 0.74),
    ('27-10-24', 36191.8, 0.6),
    ('29-09-24', 38731, 0.41),
    ('28-07-24', 36459.6, 0.22),
]

db = SessionLocal()
data = db.query(PriceData).filter(PriceData.index_name == 'NIFTY 50').order_by(PriceData.date).all()

print("Testing different formulas to match N50 Avg reference data")
print("="*80)

# Calculate 36-month rolling average
window = deque()
window_sum = 0.0
window_size = 36
results = []

for row in data:
    window.append(row.price)
    window_sum += row.price
    if len(window) > window_size:
        oldest = window.popleft()
        window_sum -= oldest
    
    if len(window) == window_size:
        avg_value = window_sum / window_size
        ratio = row.price / avg_value
        results.append((row.date, row.price, avg_value, ratio))

# Get ratios for normalization
ratios = [r[3] for r in results]
min_ratio = min(ratios)
max_ratio = max(ratios)

print(f"\nRatio range: {min_ratio:.4f} to {max_ratio:.4f}")

# Test different normalization formulas
print("\n" + "="*80)
print("Testing formulas against reference data:")
print("="*80)

for test_date_str, test_price, ref_avg in test_cases:
    test_date = datetime.strptime(test_date_str, '%d-%m-%y').date()
    
    # Find closest date in our data
    matching = [r for r in results if abs((r[0] - test_date).days) < 15]
    
    if matching:
        closest = min(matching, key=lambda r: abs((r[0] - test_date).days))
        date, price, ma, ratio = closest
        
        # Try different formulas
        formula1 = (ratio - min_ratio) / (max_ratio - min_ratio)  # Standard normalization
        formula2 = 1 - formula1  # Inverted
        formula3 = (max_ratio - ratio) / (max_ratio - min_ratio)  # Direct inversion
        
        print(f"\n{test_date_str} (DB: {date.strftime('%d-%m-%y')})")
        print(f"  Price: {price:.1f} (ref: {test_price})")
        print(f"  MA: {ma:.1f}")
        print(f"  Ratio: {ratio:.4f}")
        print(f"  Formula 1 (standard): {formula1:.2f}")
        print(f"  Formula 2 (inverted): {formula2:.2f}")
        print(f"  Formula 3 (max-ratio): {formula3:.2f}")
        print(f"  Reference Avg: {ref_avg}")
        print(f"  Best match: ", end="")
        
        diffs = [
            abs(formula1 - ref_avg),
            abs(formula2 - ref_avg),
            abs(formula3 - ref_avg)
        ]
        best = diffs.index(min(diffs)) + 1
        print(f"Formula {best} (diff: {min(diffs):.2f})")

db.close()

print("\n" + "="*80)
print("\nCONCLUSION:")
print("The formula that best matches is likely:")
print("1 - ((Price/MA - Min) / (Max - Min))")
print("This creates an inverted normalization where:")
print("- High price relative to MA = LOW score (near 0)")
print("- Low price relative to MA = HIGH score (near 1)")
