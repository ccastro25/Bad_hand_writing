# FleetLog AI: Automating Truck Maintenance Logs with AWS, Textract, and Claude
As a professional truck driver working in an environment without an internal IT team, I set out to solve a very real, everyday operational headache: turning messy, handwritten truck maintenance logs and service records into a searchable, structured digital system.
FleetLog AI is an end-to-end automation pipeline designed to ingest physical service logs, extract text using optical character recognition, and use generative AI to clean up errors and structure repair history.
How It Works
Ingest: Raw PDF logs are uploaded to an Amazon S3 bucket.
Extract: Amazon Textract runs asynchronous layout analysis to capture raw text and structural data from printed and handwritten notes.
Reason: Anthropic Claude 3.5 Sonnet (via Amazon Bedrock) acts as the intelligence layer, cleaning up OCR misreads, interpreting messy handwriting shorthand, and formatting the output into clean Markdown.
Store: The finalized, structured maintenance reports are automatically pushed back to S3 for dashboard consumption.
