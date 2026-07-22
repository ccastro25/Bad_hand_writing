import json
import boto3

# Initialize AWS clients
s3_client = boto3.client('s3')
textract_client = boto3.client('textract')
bedrock_client = boto3.client('bedrock-runtime')

BUCKET_NAME = 'your-bucket-name'
DOCUMENT_KEY = 'incoming-pdfs/sample.pdf'  # Path of PDF in S3

def run_pipeline():
    print(f"1. Ingest: Processing {DOCUMENT_KEY} from S3...")

    # 2. Extract: Call Textract asynchronously for the PDF
    # (For multi-page PDFs, Textract requires an async start/job pattern)
    start_job = textract_client.start_document_analysis(
        DocumentLocation={
            'S3Object': {
                'Bucket': BUCKET_NAME,
                'Name': DOCUMENT_KEY
            }
        },
        FeatureTypes=['LAYOUT'] # Extracts layout context (headers, tables, reading order)
    )
    
    job_id = start_job['JobId']
    print(f"Textract job started with ID: {job_id}. Waiting for completion...")

    # Wait for Textract job to complete
    import time
    while True:
        response = textract_client.get_document_analysis(JobId=job_id)
        status = response['JobStatus']
        if status in ['SUCCEEDED', 'FAILED']:
            break
        time.sleep(5)

    if status == 'FAILED':
        raise Exception("Textract analysis failed.")

    # Gather all extracted text blocks and layout info
    extracted_blocks = []
    next_token = None
    
    while True:
        kwargs = {'JobId': job_id}
        if next_token:
            kwargs['NextToken'] = next_token
        res = textract_client.get_document_analysis(**kwargs)
        extracted_blocks.extend(res['Blocks'])
        next_token = res.get('NextToken', None)
        if not next_token:
            break

    # Filter and construct a clean structural layout text representation
    raw_text_context = ""
    for block in extracted_blocks:
        if block['BlockType'] == 'LINE':
            raw_text_context += block.get('Text', '') + "\n"

    print("Extraction complete. Passing layout data to Amazon Bedrock...")

    # 3. Reason: Send raw extracted text into Amazon Bedrock (Claude 3.5 Sonnet)
    prompt = f"""
    You are an expert document assistant and editor. 
    Below is raw, unstructured text extracted via OCR from a document containing both printed text and messy handwritten notes. 
    Because of the handwriting, there may be typos, fragmented thoughts, or misread characters.
    
    Please review the text, fix interpretation errors based on context, format the notes logically into clean Markdown, and highlight any key takeaways or action items.

    RAW TEXT:
    {raw_text_context}
    """

    payload = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 4000,
        "messages": [
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": 0.1
    }

    response = bedrock_client.invoke_model(
        modelId='anthropic.claude-3-5-sonnet-20241022-v2:0',
        body=json.dumps(payload)
    )

    result = json.loads(response['body'].read())
    cleaned_output = result['content'][0]['text']

    print("\n--- FINAL CLEANED & FORMATTED OUTPUT ---")
    print(cleaned_output)

    # Optionally, save the cleaned markdown back to S3
    output_key = DOCUMENT_KEY.replace('incoming-pdfs/', 'cleaned-output/').replace('.pdf', '.md')
    s3_client.put_object(
        Bucket=BUCKET_NAME,
        Key=output_key,
        Body=cleaned_output,
        ContentType='text/markdown'
    )
    print(f"\nSaved cleaned result back to s3://{BUCKET_NAME}/{output_key}")

if __name__ == '__main__':
    run_pipeline()