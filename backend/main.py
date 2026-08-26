from datetime import datetime
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from database import get_db, engine, Base
from models import Truck, Driver, Assignment, MaintenanceLog, TruckStatus
from schemas import (
    TruckWithDriver,
    AssignmentCreate,
    AssignmentResponse,
    MaintenanceLogWithTruck,
    DriverResponse,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FleetLog AI API",
    description="Backend API for truck fleet tracking and maintenance management",
    version="1.0.0",
)


@app.get("/")
def root():
    """Health check endpoint."""
    return {"status": "ok", "service": "FleetLog AI API"}


@app.get("/trucks", response_model=list[TruckWithDriver])
def get_trucks(
    status: Optional[TruckStatus] = Query(None, description="Filter by truck status"),
    db: Session = Depends(get_db),
):
    """
    Returns a list of all trucks with their current operational status
    and currently assigned driver (if any).
    """
    query = db.query(Truck)
    
    if status:
        query = query.filter(Truck.status == status)
    
    trucks = query.all()
    
    result = []
    for truck in trucks:
        active_assignment = (
            db.query(Assignment)
            .filter(Assignment.truck_id == truck.id, Assignment.checked_in_at.is_(None))
            .options(joinedload(Assignment.driver))
            .first()
        )
        
        truck_data = TruckWithDriver.model_validate(truck)
        if active_assignment:
            truck_data.assigned_driver = DriverResponse.model_validate(
                active_assignment.driver
            )
        result.append(truck_data)
    
    return result


@app.post("/assignments", response_model=AssignmentResponse, status_code=201)
def create_assignment(assignment: AssignmentCreate, db: Session = Depends(get_db)):
    """
    Allows a driver to check-out/assign themselves to a truck.
    
    Returns an error if:
    - The truck doesn't exist or is not operational
    - The driver doesn't exist
    - The truck is already assigned to another driver
    - The driver already has an active assignment
    """
    truck = db.query(Truck).filter(Truck.id == assignment.truck_id).first()
    if not truck:
        raise HTTPException(status_code=404, detail="Truck not found")
    
    if truck.status != TruckStatus.OPERATIONAL:
        raise HTTPException(
            status_code=400,
            detail=f"Truck is not available for assignment (status: {truck.status.value})",
        )
    
    driver = db.query(Driver).filter(Driver.id == assignment.driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    
    existing_truck_assignment = (
        db.query(Assignment)
        .filter(
            Assignment.truck_id == assignment.truck_id,
            Assignment.checked_in_at.is_(None),
        )
        .first()
    )
    if existing_truck_assignment:
        raise HTTPException(
            status_code=400, detail="Truck is already assigned to another driver"
        )
    
    existing_driver_assignment = (
        db.query(Assignment)
        .filter(
            Assignment.driver_id == assignment.driver_id,
            Assignment.checked_in_at.is_(None),
        )
        .first()
    )
    if existing_driver_assignment:
        raise HTTPException(
            status_code=400, detail="Driver already has an active truck assignment"
        )
    
    new_assignment = Assignment(
        truck_id=assignment.truck_id,
        driver_id=assignment.driver_id,
        notes=assignment.notes,
        checked_out_at=datetime.utcnow(),
    )
    db.add(new_assignment)
    db.commit()
    db.refresh(new_assignment)
    
    return (
        db.query(Assignment)
        .options(joinedload(Assignment.truck), joinedload(Assignment.driver))
        .filter(Assignment.id == new_assignment.id)
        .first()
    )


@app.post("/assignments/{assignment_id}/checkin", response_model=AssignmentResponse)
def checkin_assignment(assignment_id: int, db: Session = Depends(get_db)):
    """Check-in a truck (end an active assignment)."""
    assignment = (
        db.query(Assignment)
        .options(joinedload(Assignment.truck), joinedload(Assignment.driver))
        .filter(Assignment.id == assignment_id)
        .first()
    )
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")
    
    if assignment.checked_in_at is not None:
        raise HTTPException(status_code=400, detail="Assignment is already checked in")
    
    assignment.checked_in_at = datetime.utcnow()
    db.commit()
    db.refresh(assignment)
    
    return assignment


@app.get("/logs", response_model=list[MaintenanceLogWithTruck])
def get_maintenance_logs(
    truck_id: Optional[int] = Query(None, description="Filter by truck ID"),
    limit: int = Query(100, ge=1, le=500, description="Maximum number of logs"),
    offset: int = Query(0, ge=0, description="Number of logs to skip"),
    db: Session = Depends(get_db),
):
    """
    Fetches historical maintenance reports parsed from Textract/Bedrock.
    
    Supports pagination and optional filtering by truck.
    """
    query = db.query(MaintenanceLog).options(joinedload(MaintenanceLog.truck))
    
    if truck_id:
        query = query.filter(MaintenanceLog.truck_id == truck_id)
    
    logs = (
        query.order_by(MaintenanceLog.processed_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    
    return logs


@app.get("/drivers", response_model=list[DriverResponse])
def get_drivers(db: Session = Depends(get_db)):
    """Returns a list of all registered drivers."""
    return db.query(Driver).all()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
