import json
import time
import boto3

# Initialize AWS clients (credentials via IAM Role — never hardcode keys)
s3_client = boto3.client('s3')
textract_client = boto3.client('textract')
bedrock_client = boto3.client('bedrock-runtime')

BUCKET_NAME = 'your-bucket-name'
DOCUMENT_KEY = 'incoming-pdfs/sample.pdf'
MAX_WAIT_SECONDS = 300  # 5-minute timeout for Textract job


def run_pipeline():
    print(f"1. Ingest: Processing {DOCUMENT_KEY} from S3...")

    # 2. Extract: Start async Textract job
    start_job = textract_client.start_document_analysis(
        DocumentLocation={
            'S3Object': {
                'Bucket': BUCKET_NAME,
                'Name': DOCUMENT_KEY
            }
        },
        FeatureTypes=['LAYOUT']
    )

    job_id = start_job['JobId']
    print(f"Textract job started: {job_id}. Waiting for completion...")

    # Poll with timeout
    elapsed = 0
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

    # Paginate and collect all blocks (reuse last poll response)
    extracted_blocks = list(response['Blocks'])
    next_token = response.get('NextToken')

    while next_token:
        res = textract_client.get_document_analysis(JobId=job_id, NextToken=next_token)
        extracted_blocks.extend(res['Blocks'])
        next_token = res.get('NextToken')

    # Build structured text with page markers
    raw_text_context = ""
    current_page = 0

    for block in extracted_blocks:
        if block['BlockType'] == 'PAGE':
            current_page += 1
            raw_text_context += f"\n\n--- Page {current_page} ---\n"
        elif block['BlockType'] == 'LINE':
            raw_text_context += block.get('Text', '') + "\n"

    print("Extraction complete. Sending to Amazon Bedrock (Claude)...")

    # 3. Reason: Send to Claude via Bedrock Converse API
    # Raw text wrapped in XML tags to guard against prompt injection
    prompt = f"""
You are an expert document assistant and editor.
Below is raw, unstructured text extracted via OCR from a document containing both printed text and messy handwritten notes.
Because of the handwriting, there may be typos, fragmented thoughts, or misread characters.

Please review the text, fix interpretation errors based on context, format the notes logically into clean Markdown, and highlight any key takeaways or action items.

<raw_text>
{raw_text_context}
</raw_text>
"""

    response = bedrock_client.converse(
        modelId='anthropic.claude-3-5-sonnet-20241022-v2:0',
        messages=[{"role": "user", "content": [{"text": prompt}]}],
        inferenceConfig={"maxTokens": 4000, "temperature": 0.1}
    )

    cleaned_output = response["output"]["message"]["content"][0]["text"]

    print("\n--- FINAL CLEANED & FORMATTED OUTPUT ---")
    print(cleaned_output)

    # 4. Save cleaned Markdown back to S3
    output_key = DOCUMENT_KEY.replace('incoming-pdfs/', 'cleaned-output/').replace('.pdf', '.md')
    s3_client.put_object(
        Bucket=BUCKET_NAME,
        Key=output_key,
        Body=cleaned_output,
        ContentType='text/markdown'
    )
    print(f"\nSaved to s3://{BUCKET_NAME}/{output_key}")


if __name__ == '__main__':
    run_pipeline()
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
