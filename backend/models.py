from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
import enum

from database import Base


class TruckStatus(str, enum.Enum):
    OPERATIONAL = "Operational"
    DOWN = "Down"
    IN_MAINTENANCE = "In Maintenance"


class Truck(Base):
    __tablename__ = "trucks"

    id = Column(Integer, primary_key=True, index=True)
    truck_number = Column(String(20), unique=True, nullable=False, index=True)
    make = Column(String(50))
    model = Column(String(50))
    year = Column(Integer)
    vin = Column(String(17), unique=True)
    status = Column(SQLEnum(TruckStatus), default=TruckStatus.OPERATIONAL)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    assignments = relationship("Assignment", back_populates="truck")
    maintenance_logs = relationship("MaintenanceLog", back_populates="truck")


class Driver(Base):
    __tablename__ = "drivers"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(String(20), unique=True, nullable=False, index=True)
    first_name = Column(String(50), nullable=False)
    last_name = Column(String(50), nullable=False)
    license_number = Column(String(20))
    phone = Column(String(20))
    email = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)

    assignments = relationship("Assignment", back_populates="driver")


class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    truck_id = Column(Integer, ForeignKey("trucks.id"), nullable=False)
    driver_id = Column(Integer, ForeignKey("drivers.id"), nullable=False)
    checked_out_at = Column(DateTime, default=datetime.utcnow)
    checked_in_at = Column(DateTime, nullable=True)
    notes = Column(Text)

    truck = relationship("Truck", back_populates="assignments")
    driver = relationship("Driver", back_populates="assignments")


class MaintenanceLog(Base):
    __tablename__ = "maintenance_logs"

    id = Column(Integer, primary_key=True, index=True)
    truck_id = Column(Integer, ForeignKey("trucks.id"), nullable=False)
    mechanic_name = Column(String(100))
    report_date = Column(DateTime)
    raw_text = Column(Text)
    cleaned_markdown = Column(Text)
    issues_found = Column(Text)
    s3_source_key = Column(String(255))
    s3_output_key = Column(String(255))
    processed_at = Column(DateTime, default=datetime.utcnow)

    truck = relationship("Truck", back_populates="maintenance_logs")
