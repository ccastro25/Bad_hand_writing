# FleetLog AI Database

This directory contains the PostgreSQL database schema and connection utilities for the FleetLog AI truck fleet tracking and maintenance system.

## Files

- **schema.sql** - Complete PostgreSQL DDL script with all tables, indexes, triggers, and views
- **db_connection.py** - Python database connection module using SQLAlchemy and psycopg2

## Prerequisites

1. **PostgreSQL 12+** installed and running
2. **Python 3.8+** with required packages:
   ```bash
   pip install sqlalchemy psycopg2-binary
   ```

## Database Setup

### 1. Create the Database

```bash
# Connect to PostgreSQL as superuser
psql -U postgres

# Create the database
CREATE DATABASE fleetlog;

# Exit psql
\q
```

### 2. Run the Schema

```bash
# Apply the schema to the fleetlog database
psql -U postgres -d fleetlog -f schema.sql
```

Or from within psql:

```sql
\c fleetlog
\i schema.sql
```

### 3. Verify Installation

```bash
psql -U postgres -d fleetlog -c "\dt"
```

You should see these tables:
- `trucks`
- `drivers`
- `truck_assignments`
- `maintenance_logs`

## Environment Variables

Configure database connectivity by setting these environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | Database server hostname | `localhost` |
| `DB_PORT` | Database server port | `5432` |
| `DB_NAME` | Database name | `fleetlog` |
| `DB_USER` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | (empty) |
| `DB_SSL_MODE` | PostgreSQL SSL mode | `prefer` |
| `DB_ECHO` | Enable SQL query logging | `false` |

### Example

```bash
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=fleetlog
export DB_USER=postgres
export DB_PASSWORD=your_secure_password
```

## Usage in Python

### Using SQLAlchemy Session

```python
from database.db_connection import get_db
from sqlalchemy import text

db = get_db()

with db.get_session() as session:
    result = session.execute(text("SELECT * FROM trucks WHERE status = 'Down'"))
    for row in result:
        print(row)
```

### Using Raw psycopg2 Connection

```python
from database.db_connection import get_db
from psycopg2.extras import RealDictCursor

db = get_db()

with db.get_raw_connection() as conn:
    with conn.cursor(cursor_factory=RealDictCursor) as cur:
        cur.execute("SELECT unit_number, status FROM trucks")
        trucks = cur.fetchall()
```

### Testing Connection

```bash
python -m database.db_connection
```

## Schema Overview

### Tables

- **trucks** - Core truck inventory (unit number, VIN, make/model, status, mileage)
- **drivers** - Driver information (employee ID, license info, contact details)
- **truck_assignments** - Links drivers to trucks with assignment history
- **maintenance_logs** - OCR-parsed maintenance records with structured JSON data

### Key Features

- UUID primary keys for all tables
- Automatic `updated_at` timestamps via triggers
- JSONB columns for flexible structured data storage
- GIN indexes on JSONB columns for efficient querying
- Referential integrity with cascading deletes
- Status check constraints for data validation

### Views

- **active_truck_assignments** - Current driver-truck assignments
- **recent_maintenance_summary** - Latest 100 maintenance records with truck info
