"""
FleetLog AI: OCR Pipeline for Truck Maintenance Logs

This module processes handwritten mechanic reports using:
- Amazon Textract for OCR extraction
- Amazon Bedrock (Claude) for intelligent parsing and structuring
- PostgreSQL for persistent storage of maintenance records
"""

import json
import os
import re
import time
from datetime import datetime
from typing import Optional

import boto3

# Database integration (optional - gracefully handle if not configured)
try:
    from database.db_connection import get_db
    DB_AVAILABLE = True
except ImportError:
    DB_AVAILABLE = False

# Initialize AWS clients (credentials via IAM Role — never hardcode keys)
s3_client = boto3.client('s3')
textract_client = boto3.client('textract')
bedrock_client = boto3.client('bedrock-runtime')

BUCKET_NAME = os.environ.get('S3_BUCKET_NAME', 'your-bucket-name')
DOCUMENT_KEY = os.environ.get('S3_DOCUMENT_KEY', 'incoming-pdfs/sample.pdf')
MAX_WAIT_SECONDS = 300  # 5-minute timeout for Textract job
BEDROCK_MODEL_ID = 'anthropic.claude-3-5-sonnet-20241022-v2:0'


def extract_text_from_document(bucket: str, document_key: str) -> tuple[str, str]:
    """
    Run Textract on an S3 document and return extracted text.
    
    Returns:
        Tuple of (raw_text, textract_job_id)
    """
    print(f"Starting Textract analysis for {document_key}...")
    
    start_job = textract_client.start_document_analysis(
        DocumentLocation={
            'S3Object': {
                'Bucket': bucket,
                'Name': document_key
            }
        },
        FeatureTypes=['LAYOUT']
    )

    job_id = start_job['JobId']
    print(f"Textract job started: {job_id}. Waiting for completion...")

    elapsed = 0
    status = 'IN_PROGRESS'
    response = None
    
    while elapsed < MAX_WAIT_SECONDS:
        response = textract_client.get_document_analysis(JobId=job_id)
        status = response['JobStatus']
        if status in ['SUCCEEDED', 'FAILED']:
            break
        time.sleep(5)
        elapsed += 5
    else:
        raise TimeoutError(f"Textract job did not complete within {MAX_WAIT_SECONDS}s")

    if status == 'FAILED':
        raise Exception(f"Textract analysis failed. Job ID: {job_id}")

    extracted_blocks = list(response.get('Blocks', []))
    next_token = response.get('NextToken')

    while next_token:
        res = textract_client.get_document_analysis(JobId=job_id, NextToken=next_token)
        extracted_blocks.extend(res.get('Blocks', []))
        next_token = res.get('NextToken')

    raw_text = ""
    current_page = 0

    for block in extracted_blocks:
        if block['BlockType'] == 'PAGE':
            current_page += 1
            raw_text += f"\n\n--- Page {current_page} ---\n"
        elif block['BlockType'] == 'LINE':
            raw_text += block.get('Text', '') + "\n"

    return raw_text, job_id


def parse_with_bedrock(raw_text: str) -> tuple[str, dict]:
    """
    Send raw OCR text to Claude via Bedrock for intelligent parsing.
    
    Returns:
        Tuple of (cleaned_markdown, structured_data_dict)
    """
    print("Sending to Amazon Bedrock (Claude) for parsing...")

    prompt = f"""
You are an expert fleet maintenance assistant. 
Below is raw, unstructured OCR text extracted from a handwritten mechanic report. 
Because of the handwriting, there may be typos, fragmented shorthand, or misread characters.

Please analyze the text, fix interpretation errors based on mechanical context, and output:
1. Clean Markdown formatting of the notes.
2. A structured JSON block at the very end, wrapped in ```json``` code fence, with these exact keys:
   - "truck_id": string (the truck unit number or identifier)
   - "status": string ("Operational" or "Down")
   - "mechanic_name": string
   - "date": string (ISO format YYYY-MM-DD if possible)
   - "issues_found": array of strings (list of issues/repairs noted)
   - "mileage": integer or null (if mileage is mentioned)
   - "parts_used": array of strings (parts mentioned, if any)
   - "service_type": string (e.g., "Routine Maintenance", "Repair", "Inspection")

<raw_text>
{raw_text}
</raw_text>
"""

    response = bedrock_client.converse(
        modelId=BEDROCK_MODEL_ID,
        messages=[{"role": "user", "content": [{"text": prompt}]}],
        inferenceConfig={"maxTokens": 4000, "temperature": 0.1}
    )

    cleaned_output = response["output"]["message"]["content"][0]["text"]
    
    structured_data = extract_json_from_response(cleaned_output)
    
    return cleaned_output, structured_data


def extract_json_from_response(text: str) -> dict:
    """Extract JSON block from Claude's response."""
    json_match = re.search(r'```json\s*([\s\S]*?)\s*```', text)
    
    if json_match:
        try:
            return json.loads(json_match.group(1))
        except json.JSONDecodeError as e:
            print(f"Warning: Failed to parse JSON from response: {e}")
    
    json_match = re.search(r'\{[\s\S]*"truck_id"[\s\S]*\}', text)
    if json_match:
        try:
            return json.loads(json_match.group(0))
        except json.JSONDecodeError:
            pass
    
    return {}


def save_to_s3(bucket: str, document_key: str, content: str) -> str:
    """Save cleaned output to S3 and return the output key."""
    output_key = document_key.replace('incoming-pdfs/', 'cleaned-output/').replace('.pdf', '.md')
    s3_client.put_object(
        Bucket=bucket,
        Key=output_key,
        Body=content,
        ContentType='text/markdown'
    )
    return output_key


def save_to_database(
    truck_id_str: str,
    raw_text: str,
    cleaned_markdown: str,
    structured_data: dict,
    textract_job_id: str,
    source_bucket: str,
    source_key: str
) -> Optional[str]:
    """
    Save maintenance log to PostgreSQL database.
    
    Returns:
        The UUID of the created maintenance_log record, or None if DB not available
    """
    if not DB_AVAILABLE:
        print("Database module not available. Skipping database insert.")
        return None
    
    db = get_db()
    
    service_date_str = structured_data.get('date')
    try:
        service_date = datetime.strptime(service_date_str, '%Y-%m-%d').date() if service_date_str else datetime.now().date()
    except ValueError:
        service_date = datetime.now().date()
    
    mileage = structured_data.get('mileage')
    if mileage is not None:
        try:
            mileage = int(mileage)
        except (ValueError, TypeError):
            mileage = None
    
    with db.get_raw_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT truck_id FROM trucks WHERE unit_number = %s",
                (truck_id_str,)
            )
            result = cur.fetchone()
            
            if result:
                truck_uuid = result[0]
            else:
                cur.execute(
                    """
                    INSERT INTO trucks (unit_number, status)
                    VALUES (%s, %s)
                    RETURNING truck_id
                    """,
                    (truck_id_str, structured_data.get('status', 'Operational'))
                )
                truck_uuid = cur.fetchone()[0]
                print(f"Created new truck record: {truck_id_str}")
            
            cur.execute(
                """
                INSERT INTO maintenance_logs (
                    truck_id,
                    service_date,
                    mechanic_name,
                    truck_status,
                    issues_found,
                    raw_ocr_text,
                    cleaned_markdown,
                    structured_json,
                    source_document_key,
                    source_bucket,
                    mileage_at_service,
                    service_type,
                    textract_job_id,
                    bedrock_model_id
                ) VALUES (
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                )
                RETURNING log_id
                """,
                (
                    truck_uuid,
                    service_date,
                    structured_data.get('mechanic_name'),
                    structured_data.get('status'),
                    json.dumps(structured_data.get('issues_found', [])),
                    raw_text,
                    cleaned_markdown,
                    json.dumps(structured_data),
                    source_key,
                    source_bucket,
                    mileage,
                    structured_data.get('service_type'),
                    textract_job_id,
                    BEDROCK_MODEL_ID
                )
            )
            log_id = cur.fetchone()[0]
            
            if structured_data.get('status') == 'Down':
                cur.execute(
                    "UPDATE trucks SET status = 'Down' WHERE truck_id = %s",
                    (truck_uuid,)
                )
    
    print(f"Saved to database: maintenance_log {log_id}")
    return str(log_id)


def run_pipeline(
    bucket: str = None,
    document_key: str = None,
    save_to_db: bool = True
) -> dict:
    """
    Execute the full OCR pipeline: Extract -> Parse -> Store
    
    Args:
        bucket: S3 bucket name (defaults to BUCKET_NAME env var)
        document_key: S3 object key (defaults to DOCUMENT_KEY env var)
        save_to_db: Whether to save results to PostgreSQL
    
    Returns:
        Dictionary with pipeline results
    """
    bucket = bucket or BUCKET_NAME
    document_key = document_key or DOCUMENT_KEY
    
    print(f"1. Ingest: Processing {document_key} from S3...")
    
    raw_text, textract_job_id = extract_text_from_document(bucket, document_key)
    print("Extraction complete.")
    
    cleaned_markdown, structured_data = parse_with_bedrock(raw_text)
    
    print("\n--- FINAL CLEANED & FORMATTED OUTPUT ---")
    print(cleaned_markdown)
    
    output_key = save_to_s3(bucket, document_key, cleaned_markdown)
    print(f"\nSaved to s3://{bucket}/{output_key}")
    
    log_id = None
    if save_to_db and structured_data.get('truck_id'):
        log_id = save_to_database(
            truck_id_str=structured_data['truck_id'],
            raw_text=raw_text,
            cleaned_markdown=cleaned_markdown,
            structured_data=structured_data,
            textract_job_id=textract_job_id,
            source_bucket=bucket,
            source_key=document_key
        )
    
    return {
        'source_bucket': bucket,
        'source_key': document_key,
        'output_key': output_key,
        'textract_job_id': textract_job_id,
        'structured_data': structured_data,
        'database_log_id': log_id
    }


if __name__ == '__main__':
    result = run_pipeline()
    print("\n--- PIPELINE RESULT ---")
    print(json.dumps(result, indent=2, default=str))
