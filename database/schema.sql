-- FleetLog AI: PostgreSQL Database Schema
-- Truck Fleet Tracking and Maintenance System

-- Enable UUID extension for generating unique identifiers
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TRUCKS TABLE
-- Core table storing all truck information
-- ============================================
CREATE TABLE trucks (
    truck_id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    unit_number     VARCHAR(50) NOT NULL UNIQUE,
    vin             VARCHAR(17) UNIQUE,
    make            VARCHAR(100),
    model           VARCHAR(100),
    year            INTEGER CHECK (year >= 1900 AND year <= 2100),
    license_plate   VARCHAR(20),
    status          VARCHAR(20) NOT NULL DEFAULT 'Operational' 
                    CHECK (status IN ('Operational', 'Down', 'In Service', 'Retired')),
    mileage         INTEGER DEFAULT 0 CHECK (mileage >= 0),
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_trucks_status ON trucks(status);
CREATE INDEX idx_trucks_unit_number ON trucks(unit_number);

-- ============================================
-- DRIVERS TABLE
-- Stores driver information
-- ============================================
CREATE TABLE drivers (
    driver_id       UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id     VARCHAR(50) NOT NULL UNIQUE,
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(255) UNIQUE,
    phone           VARCHAR(20),
    license_number  VARCHAR(50),
    license_state   VARCHAR(2),
    license_expiry  DATE,
    hire_date       DATE,
    status          VARCHAR(20) NOT NULL DEFAULT 'Active'
                    CHECK (status IN ('Active', 'Inactive', 'On Leave', 'Terminated')),
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_drivers_status ON drivers(status);
CREATE INDEX idx_drivers_employee_id ON drivers(employee_id);
CREATE INDEX idx_drivers_name ON drivers(last_name, first_name);

-- ============================================
-- TRUCK_ASSIGNMENTS TABLE
-- Tracks which driver is assigned to which truck
-- ============================================
CREATE TABLE truck_assignments (
    assignment_id   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    truck_id        UUID NOT NULL REFERENCES trucks(truck_id) ON DELETE CASCADE,
    driver_id       UUID NOT NULL REFERENCES drivers(driver_id) ON DELETE CASCADE,
    assigned_date   DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date        DATE,
    is_primary      BOOLEAN DEFAULT TRUE,
    notes           TEXT,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_assignment_dates CHECK (end_date IS NULL OR end_date >= assigned_date)
);

CREATE INDEX idx_truck_assignments_truck ON truck_assignments(truck_id);
CREATE INDEX idx_truck_assignments_driver ON truck_assignments(driver_id);
CREATE INDEX idx_truck_assignments_active ON truck_assignments(truck_id, driver_id) 
    WHERE end_date IS NULL;

-- ============================================
-- MAINTENANCE_LOGS TABLE
-- Stores maintenance records parsed from OCR pipeline
-- ============================================
CREATE TABLE maintenance_logs (
    log_id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    truck_id            UUID NOT NULL REFERENCES trucks(truck_id) ON DELETE CASCADE,
    
    -- Fields extracted from OCR/Claude output
    service_date        DATE NOT NULL,
    mechanic_name       VARCHAR(200),
    truck_status        VARCHAR(20) CHECK (truck_status IN ('Operational', 'Down')),
    issues_found        JSONB,
    
    -- Full text content
    raw_ocr_text        TEXT,
    cleaned_markdown    TEXT,
    structured_json     JSONB,
    
    -- Source document tracking
    source_document_key VARCHAR(500),
    source_bucket       VARCHAR(255),
    
    -- Metadata
    mileage_at_service  INTEGER CHECK (mileage_at_service >= 0),
    service_type        VARCHAR(100),
    labor_hours         DECIMAL(5,2),
    parts_cost          DECIMAL(10,2),
    labor_cost          DECIMAL(10,2),
    total_cost          DECIMAL(10,2),
    
    -- Processing metadata
    processed_at        TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    textract_job_id     VARCHAR(100),
    bedrock_model_id    VARCHAR(100),
    
    created_at          TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_maintenance_logs_truck ON maintenance_logs(truck_id);
CREATE INDEX idx_maintenance_logs_date ON maintenance_logs(service_date DESC);
CREATE INDEX idx_maintenance_logs_mechanic ON maintenance_logs(mechanic_name);
CREATE INDEX idx_maintenance_logs_status ON maintenance_logs(truck_status);
CREATE INDEX idx_maintenance_logs_issues ON maintenance_logs USING GIN (issues_found);
CREATE INDEX idx_maintenance_logs_structured ON maintenance_logs USING GIN (structured_json);

-- ============================================
-- TRIGGER FUNCTION: Auto-update updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables
CREATE TRIGGER update_trucks_updated_at
    BEFORE UPDATE ON trucks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_drivers_updated_at
    BEFORE UPDATE ON drivers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_truck_assignments_updated_at
    BEFORE UPDATE ON truck_assignments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maintenance_logs_updated_at
    BEFORE UPDATE ON maintenance_logs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- HELPFUL VIEWS
-- ============================================

-- View: Current active truck assignments
CREATE VIEW active_truck_assignments AS
SELECT 
    ta.assignment_id,
    t.unit_number,
    t.make,
    t.model,
    t.status as truck_status,
    d.first_name || ' ' || d.last_name as driver_name,
    d.employee_id,
    ta.assigned_date,
    ta.is_primary
FROM truck_assignments ta
JOIN trucks t ON ta.truck_id = t.truck_id
JOIN drivers d ON ta.driver_id = d.driver_id
WHERE ta.end_date IS NULL
ORDER BY t.unit_number;

-- View: Recent maintenance summary
CREATE VIEW recent_maintenance_summary AS
SELECT 
    t.unit_number,
    t.make,
    t.model,
    ml.service_date,
    ml.mechanic_name,
    ml.truck_status,
    ml.issues_found,
    ml.total_cost
FROM maintenance_logs ml
JOIN trucks t ON ml.truck_id = t.truck_id
ORDER BY ml.service_date DESC
LIMIT 100;
