from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict

from models import TruckStatus


class DriverBase(BaseModel):
    employee_id: str
    first_name: str
    last_name: str
    license_number: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None


class DriverResponse(DriverBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TruckBase(BaseModel):
    truck_number: str
    make: Optional[str] = None
    model: Optional[str] = None
    year: Optional[int] = None
    vin: Optional[str] = None
    status: TruckStatus = TruckStatus.OPERATIONAL


class TruckResponse(TruckBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TruckWithDriver(TruckResponse):
    assigned_driver: Optional[DriverResponse] = None


class AssignmentCreate(BaseModel):
    truck_id: int
    driver_id: int
    notes: Optional[str] = None


class AssignmentResponse(BaseModel):
    id: int
    truck_id: int
    driver_id: int
    checked_out_at: datetime
    checked_in_at: Optional[datetime] = None
    notes: Optional[str] = None
    truck: TruckResponse
    driver: DriverResponse

    model_config = ConfigDict(from_attributes=True)


class MaintenanceLogResponse(BaseModel):
    id: int
    truck_id: int
    mechanic_name: Optional[str] = None
    report_date: Optional[datetime] = None
    raw_text: Optional[str] = None
    cleaned_markdown: Optional[str] = None
    issues_found: Optional[str] = None
    s3_source_key: Optional[str] = None
    s3_output_key: Optional[str] = None
    processed_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MaintenanceLogWithTruck(MaintenanceLogResponse):
    truck: TruckResponse

    model_config = ConfigDict(from_attributes=True)
