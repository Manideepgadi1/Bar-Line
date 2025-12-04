from main import SessionLocal, PriceData, IndexInfo

db = SessionLocal()

# Check all indices
indices = db.query(IndexInfo).all()
print(f'Total indices in database: {len(indices)}')
print('\nAvailable indices:')
for idx in indices:
    count = db.query(PriceData).filter(PriceData.index_name == idx.name).count()
    print(f'  {idx.name}: {count} records')

# Check if there's any data at all
total_records = db.query(PriceData).count()
print(f'\nTotal price records across all indices: {total_records}')

# Show sample from any available index
if total_records > 0:
    sample = db.query(PriceData).limit(5).all()
    print('\nSample records (first 5):')
    for row in sample:
        print(f'  {row.index_name}: {row.date} - Price: {row.price}')

db.close()
