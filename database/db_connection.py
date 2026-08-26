"""
FleetLog AI: Database Connection Module

Provides secure database connectivity using environment variables for credentials.
Supports both SQLAlchemy ORM and raw psycopg2 connections.
"""

import os
from contextlib import contextmanager
from typing import Optional, Generator
from urllib.parse import quote_plus

import psycopg2
from psycopg2.extras import RealDictCursor
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import QueuePool


class DatabaseConfig:
    """Database configuration loaded from environment variables."""
    
    def __init__(self):
        self.host = os.environ.get('DB_HOST', 'localhost')
        self.port = os.environ.get('DB_PORT', '5432')
        self.database = os.environ.get('DB_NAME', 'fleetlog')
        self.user = os.environ.get('DB_USER', 'postgres')
        self.password = os.environ.get('DB_PASSWORD', '')
        self.ssl_mode = os.environ.get('DB_SSL_MODE', 'prefer')
        
    @property
    def connection_string(self) -> str:
        """Generate SQLAlchemy connection string."""
        password_encoded = quote_plus(self.password) if self.password else ''
        return (
            f"postgresql://{self.user}:{password_encoded}@"
            f"{self.host}:{self.port}/{self.database}"
            f"?sslmode={self.ssl_mode}"
        )
    
    @property
    def psycopg2_params(self) -> dict:
        """Generate psycopg2 connection parameters."""
        return {
            'host': self.host,
            'port': self.port,
            'dbname': self.database,
            'user': self.user,
            'password': self.password,
            'sslmode': self.ssl_mode
        }


class DatabaseConnection:
    """
    Manages database connections for the FleetLog AI application.
    
    Usage:
        db = DatabaseConnection()
        
        # Using SQLAlchemy session
        with db.get_session() as session:
            session.execute(...)
        
        # Using raw psycopg2 connection
        with db.get_raw_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(...)
    """
    
    _instance: Optional['DatabaseConnection'] = None
    _engine = None
    _session_factory = None
    
    def __new__(cls):
        """Singleton pattern to reuse connection pool."""
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
            
        self.config = DatabaseConfig()
        self._initialize_engine()
        self._initialized = True
    
    def _initialize_engine(self):
        """Initialize SQLAlchemy engine with connection pooling."""
        self._engine = create_engine(
            self.config.connection_string,
            poolclass=QueuePool,
            pool_size=5,
            max_overflow=10,
            pool_timeout=30,
            pool_recycle=1800,
            echo=os.environ.get('DB_ECHO', 'false').lower() == 'true'
        )
        self._session_factory = sessionmaker(bind=self._engine)
    
    @contextmanager
    def get_session(self) -> Generator[Session, None, None]:
        """
        Get a SQLAlchemy session with automatic commit/rollback.
        
        Yields:
            SQLAlchemy Session object
            
        Example:
            with db.get_session() as session:
                result = session.execute(text("SELECT * FROM trucks"))
        """
        session = self._session_factory()
        try:
            yield session
            session.commit()
        except Exception:
            session.rollback()
            raise
        finally:
            session.close()
    
    @contextmanager
    def get_raw_connection(self) -> Generator[psycopg2.extensions.connection, None, None]:
        """
        Get a raw psycopg2 connection for direct database access.
        
        Yields:
            psycopg2 connection object
            
        Example:
            with db.get_raw_connection() as conn:
                with conn.cursor(cursor_factory=RealDictCursor) as cur:
                    cur.execute("SELECT * FROM trucks WHERE status = %s", ('Down',))
                    rows = cur.fetchall()
        """
        conn = psycopg2.connect(**self.config.psycopg2_params)
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()
    
    def test_connection(self) -> bool:
        """
        Test database connectivity.
        
        Returns:
            True if connection successful, raises exception otherwise
        """
        with self.get_raw_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1")
                return cur.fetchone()[0] == 1
    
    @property
    def engine(self):
        """Get the SQLAlchemy engine for advanced operations."""
        return self._engine


def get_db() -> DatabaseConnection:
    """Get the singleton database connection instance."""
    return DatabaseConnection()


if __name__ == '__main__':
    print("Testing database connection...")
    print(f"Host: {os.environ.get('DB_HOST', 'localhost')}")
    print(f"Database: {os.environ.get('DB_NAME', 'fleetlog')}")
    
    try:
        db = get_db()
        if db.test_connection():
            print("Connection successful!")
    except Exception as e:
        print(f"Connection failed: {e}")
        print("\nMake sure to set these environment variables:")
        print("  DB_HOST     - Database host (default: localhost)")
        print("  DB_PORT     - Database port (default: 5432)")
        print("  DB_NAME     - Database name (default: fleetlog)")
        print("  DB_USER     - Database user (default: postgres)")
        print("  DB_PASSWORD - Database password")
        print("  DB_SSL_MODE - SSL mode (default: prefer)")
