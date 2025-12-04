from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, String, Float, Date, Index as SQLIndex
from sqlalchemy.orm import (
    declarative_base,
    sessionmaker,
    Session,
    Mapped,
    mapped_column
)
from datetime import datetime, date as dt_date
from collections import deque
import os
from typing import List, Optional, Deque
from pydantic import BaseModel
from dateutil.relativedelta import relativedelta

MOVING_AVERAGE_PERIOD = 12  # months

# Database configuration
# Use SQLite if PostgreSQL not available
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "sqlite:///./financial_dashboard.db"  # SQLite: no installation needed
    # "postgresql://postgres:postgres@localhost:5432/financial_dashboard"  # PostgreSQL: uncomment when ready
)

# SQLAlchemy setup
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Database Models
class PriceData(Base):
    __tablename__ = "price_data"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    index_name: Mapped[str] = mapped_column(String, nullable=False)
    date: Mapped[dt_date] = mapped_column(Date, nullable=False)
    original_date: Mapped[Optional[str]] = mapped_column(String)
    price: Mapped[float] = mapped_column(Float, nullable=False)
    moving_avg: Mapped[Optional[float]] = mapped_column(Float)
    normalized_avg: Mapped[Optional[float]] = mapped_column(Float)
    bar_color: Mapped[Optional[str]] = mapped_column(String)
    
    __table_args__ = (
        SQLIndex('idx_index_date', 'index_name', 'date'),
    )

class IndexInfo(Base):
    __tablename__ = "indices"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, unique=True, nullable=False, index=True)

# Pydantic models for API responses
class PriceDataResponse(BaseModel):
    date: str
    originalDate: str
    price: float
    threeYearAvg: Optional[float]
    threeYearAvgNormalized: Optional[float]
    
    class Config:
        from_attributes = True

class IndicesResponse(BaseModel):
    success: bool
    indices: List[str]
    count: int

class DataResponse(BaseModel):
    success: bool
    indexName: str
    data: List[PriceDataResponse]
    count: int

class HealthResponse(BaseModel):
    status: str
    message: str
    dataLoaded: bool
    indicesCount: int

# Create FastAPI app
app = FastAPI(
    title="Financial Dashboard API",
    description="FastAPI backend for financial indices data visualization",
    version="2.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency to get database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Create tables
Base.metadata.create_all(bind=engine)

# API Endpoints
@app.get("/api/indices", response_model=IndicesResponse)
async def get_indices():
    """Get list of all available indices"""
    db = SessionLocal()
    try:
        indices = db.query(IndexInfo.name).order_by(IndexInfo.name).all()
        indices_list = [idx[0] for idx in indices]
        
        return {
            "success": True,
            "indices": indices_list,
            "count": len(indices_list)
        }
    finally:
        db.close()

@app.get("/api/data/{index_name}", response_model=DataResponse)
async def get_index_data(index_name: str, years: Optional[int] = Query(default=None, ge=1, le=50)):
    """Get data for a specific index"""
    db = SessionLocal()
    try:
        # Check if index exists
        index_exists = db.query(IndexInfo).filter(IndexInfo.name == index_name).first()
        if not index_exists:
            raise HTTPException(status_code=404, detail=f'Index "{index_name}" not found')
        
        # Fetch price data
        data = db.query(PriceData).filter(
            PriceData.index_name == index_name
        ).order_by(PriceData.date).all()
        
        if not data:
            raise HTTPException(status_code=404, detail=f'No data found for index "{index_name}"')
        
        # Calculate rolling 3-year (36 month) average
        window: Deque[float] = deque()
        window_sum = 0.0
        window_size = 36  # 3 years of monthly data
        rolling_avgs: List[Optional[float]] = []
        price_to_ma_ratios: List[Optional[float]] = []

        for row in data:
            window.append(row.price)
            window_sum += row.price
            if len(window) > window_size:
                oldest = window.popleft()
                window_sum -= oldest

            avg_value: Optional[float] = None
            ratio: Optional[float] = None
            
            if len(window) == window_size:
                avg_value = round(float(window_sum / window_size), 2)
                if avg_value > 0:
                    ratio = float(row.price / avg_value)

            rolling_avgs.append(avg_value)
            price_to_ma_ratios.append(ratio)

        # Normalize using inverted Price/MA ratio approach
        # When price is high relative to MA (ratio > 1), normalized value should be LOW
        # When price is low relative to MA (ratio < 1), normalized value should be HIGH
        valid_ratios = [r for r in price_to_ma_ratios if r is not None]
        if valid_ratios:
            min_ratio = min(valid_ratios)
            max_ratio = max(valid_ratios)
            denominator = (max_ratio - min_ratio) or 1
            normalized_avgs: List[Optional[float]] = []
            for ratio in price_to_ma_ratios:
                if ratio is None:
                    normalized_avgs.append(None)
                    continue
                # Inverted normalization: high ratio = low score
                normalized_value = 1.0 - float((ratio - min_ratio) / denominator)
                normalized_avgs.append(round(normalized_value, 4))
        else:
            normalized_avgs = [None] * len(price_to_ma_ratios)

        # Calculate 4-year forward profit percentage for each point
        months_forward = 48  # 4 years * 12 months
        prices = [row.price for row in data]
        profit_4yr = []
        for idx, price in enumerate(prices):
            if idx + months_forward < len(prices):
                future_price = prices[idx + months_forward]
                profit = ((future_price - price) / price) * 100
                profit_4yr.append(round(profit, 2))
            else:
                profit_4yr.append(None)

        structured_rows = [
            (
                row.date,
                {
                    "date": row.date.strftime('%Y-%m-%d'),
                    "originalDate": row.original_date,
                    "price": row.price,
                    "threeYearAvg": avg,
                    "threeYearAvgNormalized": norm,
                    "profit4yr": profit_4yr[idx]
                }
            )
            for idx, (row, avg, norm) in enumerate(zip(data, rolling_avgs, normalized_avgs))
        ]

        if years:
            latest_date = data[-1].date
            cutoff_date = latest_date - relativedelta(years=years)
            structured_rows = [entry for entry in structured_rows if entry[0] >= cutoff_date]

        formatted_data = [entry[1] for entry in structured_rows]
        
        return {
            "success": True,
            "indexName": index_name,
            "data": formatted_data,
            "count": len(formatted_data)
        }
    finally:
        db.close()

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    db = SessionLocal()
    try:
        indices_count = db.query(IndexInfo).count()
        data_loaded = indices_count > 0
        
        return {
            "status": "ok",
            "message": "Financial Dashboard Backend API (FastAPI + PostgreSQL)",
            "dataLoaded": data_loaded,
            "indicesCount": indices_count
        }
    finally:
        db.close()

if __name__ == "__main__":
    import uvicorn
    print("🚀 FastAPI server starting on http://localhost:5000")
    print("📡 API endpoints:")
    print("   GET /api/indices - Get list of indices")
    print("   GET /api/data/:indexName - Get data for specific index")
    print("   GET /health - Health check")
    print("   GET /docs - Interactive API documentation")
    uvicorn.run(app, host="0.0.0.0", port=5000, reload=True)
