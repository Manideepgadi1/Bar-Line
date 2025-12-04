# FastAPI + PostgreSQL Setup Guide (No Docker)

## Step 1: Install PostgreSQL

### Download & Install:
1. **Download:** https://www.enterprisedb.com/downloads/postgres-postgresql-downloads
2. **Select:** PostgreSQL 15 or 16 for Windows x64
3. **Run installer** and follow these settings:
   - Password: `postgres` (or remember your custom password)
   - Port: `5432` (default)
   - Install Stack Builder: **Skip** (not needed)

### Verify Installation:
After installation, open PowerShell and run:
```powershell
psql --version
```

If this fails, add to PATH:
```powershell
$env:Path += ";C:\Program Files\PostgreSQL\15\bin"
```

---

## Step 2: Create Database

Open **SQL Shell (psql)** from Start Menu or run:
```powershell
psql -U postgres
```

Then create the database:
```sql
CREATE DATABASE financial_dashboard;
\q
```

---

## Step 3: Install FastAPI Dependencies

```powershell
cd d:\Bar-Line\backend
D:/Bar-Line/.venv-1/Scripts/python.exe -m pip install fastapi uvicorn sqlalchemy psycopg2-binary pandas pydantic
```

---

## Step 4: Set Database Connection

**Set environment variable:**
```powershell
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/financial_dashboard"
```

**Replace `postgres:postgres` if you set a different password:**
- Format: `postgresql://username:password@host:port/database`
- Example: `postgresql://postgres:mypassword@localhost:5432/financial_dashboard`

---

## Step 5: Migrate CSV Data to PostgreSQL

```powershell
cd d:\Bar-Line\backend
D:/Bar-Line/.venv-1/Scripts/python.exe migrate.py
```

**Expected output:**
```
🚀 Starting CSV to PostgreSQL migration...
📂 Loading CSV from: d:\Bar-Line\backend\data\Latest_Indices_rawdata_14112025.csv
✅ Loaded 7378 records
📈 Found 126 indices
🔌 Connecting to PostgreSQL...
📋 Creating tables...
💾 Inserting indices...
✅ Inserted 126 indices
🔄 Processing price data...
💾 Inserting 30744 price records...
✅ Migration completed successfully!
```

---

## Step 6: Start FastAPI Backend

```powershell
cd d:\Bar-Line\backend
D:/Bar-Line/.venv-1/Scripts/python.exe main.py
```

**Server should start on:** `http://localhost:5000`

**Test endpoints:**
- Health: http://localhost:5000/health
- API Docs: http://localhost:5000/docs
- Indices: http://localhost:5000/api/indices

---

## Troubleshooting

### "psql is not recognized"
- Add PostgreSQL to PATH: `$env:Path += ";C:\Program Files\PostgreSQL\15\bin"`
- Or use full path: `"C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres`

### "password authentication failed"
Update DATABASE_URL with correct password:
```powershell
$env:DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/financial_dashboard"
```

### "could not connect to server"
- Check PostgreSQL service is running: `Get-Service postgresql*`
- Start it: `Start-Service postgresql-x64-15`

### Migration fails
- Verify database exists: `psql -U postgres -c "\l"`
- Check CSV file location: `ls backend/data/Latest_Indices_rawdata_14112025.csv`

---

## Quick Commands

**Set DATABASE_URL (every time you open new terminal):**
```powershell
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/financial_dashboard"
```

**Run FastAPI:**
```powershell
cd d:\Bar-Line\backend
D:/Bar-Line/.venv-1/Scripts/python.exe main.py
```

**Run Frontend (separate terminal):**
```powershell
cd d:\Bar-Line
npm run dev
```

---

## Once Done, Tell Me:

✅ "PostgreSQL installed"
✅ "Database created"
✅ "Dependencies installed"
✅ "Migration complete"
✅ "FastAPI running"

Then I'll verify everything is working!
