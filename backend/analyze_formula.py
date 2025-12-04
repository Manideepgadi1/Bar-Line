"""
Analyze N50 reference data to determine the average formula.
Looking at patterns in the 0-1 normalized values.
"""

# Reference data: Date, Price, N50_Avg
reference_data = [
    ('26-01-14', 8201.5, 0.97),
    ('23-02-14', 7986.7, 0.96),
    ('30-03-14', 8659.7, 0.92),
    ('28-12-14', 10821.9, 0.06),
    ('25-01-15', 11518.8, 0.05),
    ('22-02-15', 11642.3, 0.11),
    ('29-03-20', 11736, 0.92),
    ('26-04-20', 12914.9, 0.99),
    ('31-05-20', 13205.4, 0.99),
    ('28-06-20', 14609.9, 0.98),
    ('30-10-21', 25700.9, 0.08),
    ('28-11-21', 24792.4, 0.08),
    ('26-12-21', 24280.3, 0.17),
    ('30-04-23', 26087.5, 0.01),
    ('28-05-23', 26840, 0.01),
    ('25-06-23', 27403.8, 0.02),
    ('28-07-24', 36459.6, 0.22),
    ('25-08-24', 36754, 0.31),
    ('29-09-24', 38731, 0.41),
    ('27-10-24', 36191.8, 0.6),
    ('24-11-24', 35166.1, 0.71),
    ('29-12-24', 35343.9, 0.54),
    ('26-01-25', 34442.9, 0.74),
    ('23-02-25', 34094.4, 0.7),
    ('30-03-25', 35124, 0.66),
    ('27-04-25', 35980.5, 0.71),
    ('25-05-25', 36992.8, 0.36),
    ('29-06-25', 37992.8, 0.23),
    ('27-07-25', 37479.5, 0.22),
    ('31-08-25', 36963.5, 0.54),
    ('28-09-25', 37423.5, 0.54),
    ('26-10-25', 38846.1, 0.41),
    ('16-11-25', 38366.9, 0.52),
]

print("Analyzing patterns in N50 Avg (normalized 0-1 values):")
print("="*80)

# Key observations:
print("\nKey observations:")
print("1. High prices (38K+) can have LOW avg (0.22-0.52) → NOT price-based normalization")
print("2. Low prices (8K-12K in 2014) have HIGH avg (0.92-0.97) → INVERSE relationship?")
print("3. Similar prices have very different avgs:")
print("   - 35K-36K range: 0.22 to 0.74")
print("   - 26K-27K range: 0.01 to 0.41")

# Try to find pattern: maybe it's (Price - SMA) / SMA normalized?
# Or maybe it's comparing price to historical highs/lows?

print("\n\nHypothesis 1: Distance from moving average, normalized")
print("If avg = 1.0 means price is at lowest relative to MA")
print("If avg = 0.0 means price is at highest relative to MA")

print("\n\nHypothesis 2: Percentile ranking")
print("Recent high prices get LOW scores (they're outliers)")
print("Prices near long-term average get MID scores")

print("\n\nHypothesis 3: Inverted normalization")
print("Where recent peaks = 0, and corrections/dips = 1")

print("\n" + "="*80)
print("\nTO DETERMINE EXACT FORMULA, I need to:")
print("1. Calculate 36-month moving average for each date")
print("2. Test different formulas:")
print("   a) (MA - Price) / (Max - Min) of (MA - Price)")
print("   b) 1 - ((Price - Min) / (Max - Min))")
print("   c) (Price / MA) inverted and normalized")
print("\n3. See which formula produces values closest to reference")

print("\n\nRECOMMENDATION:")
print("Without the exact source/formula, I'll implement a configurable approach:")
print("- Option A: Keep current normalized rolling average")
print("- Option B: Use Price/MA ratio normalized (like earlier suggestion)")
print("- Option C: Implement inverted normalization (high price = low score)")
print("\nWhich matches your reference behavior best?")
