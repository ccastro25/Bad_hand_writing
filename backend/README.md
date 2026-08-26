# FleetLog AI Backend API

REST API service for the FleetLog AI truck fleet tracking and maintenance management system.

## Prerequisites

- Python 3.10+
- PostgreSQL database
- pip (Python package manager)

## Setup

### 1. Create and activate a virtual environment

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure the database connection

Create a `.env` file in the `backend/` directory:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/fleetlog
```

Or set the environment variable directly:

```bash
export DATABASE_URL="postgresql://username:password@localhost:5432/fleetlog"
```

### 4. Initialize the database

The application will automatically create tables on startup. Ensure your PostgreSQL database exists:

```bash
createdb fleetlog
```

## Running the API

### Development mode (with auto-reload)

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Production mode

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

Or run directly:

```bash
python main.py
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| GET | `/trucks` | List all trucks with status and assigned driver |
| POST | `/assignments` | Assign a driver to a truck (check-out) |
| POST | `/assignments/{id}/checkin` | Check-in a truck (end assignment) |
| GET | `/logs` | Fetch maintenance logs from Textract/Bedrock |
| GET | `/drivers` | List all registered drivers |

## API Documentation

Once the server is running, access the interactive API documentation at:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Example Requests

### Get all trucks

```bash
curl http://localhost:8000/trucks
```

### Filter trucks by status

```bash
curl "http://localhost:8000/trucks?status=Operational"
```

### Assign a driver to a truck

```bash
curl -X POST http://localhost:8000/assignments \
  -H "Content-Type: application/json" \
  -d '{"truck_id": 1, "driver_id": 1, "notes": "Morning delivery route"}'
```

### Check-in a truck

```bash
curl -X POST http://localhost:8000/assignments/1/checkin
```

### Get maintenance logs

```bash
curl "http://localhost:8000/logs?limit=10"
```

### Get logs for a specific truck

```bash
curl "http://localhost:8000/logs?truck_id=5"
```

## Project Structure

```
backend/
├── main.py           # FastAPI application and route handlers
├── models.py         # SQLAlchemy ORM models
├── schemas.py        # Pydantic request/response schemas
├── database.py       # Database connection and session management
├── config.py         # Application settings (env vars)
├── requirements.txt  # Python dependencies
└── README.md         # This file
```
