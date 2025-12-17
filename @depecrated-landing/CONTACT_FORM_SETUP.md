# Contact Form Setup Documentation

## Overview
This document explains the implementation of the contact form for the Lexa UI landing page.

## Components

### 1. Frontend (Contact Form)
- Located in `src/components/sections/Contact.astro`
- Contains fields: Name, Email, Company, Phone, Message
- JavaScript handles form submission to `/api/contact`
- Provides loading state and success/error feedback

### 2. Backend API Endpoint
- Located in `src/pages/api/contact.ts`
- Handles POST requests from the contact form
- Validates form data before processing
- Stores data in Google Sheets and sends email notifications

### 3. Google Sheets Integration
- Uses Google Sheets API to store form submissions
- Uses default GCP service account for authentication
- Stores data in format: Timestamp, Name, Company, Email, Phone, Message

### 4. Email Notifications
- Uses nodemailer with Gmail service
- Sends notifications for each form submission
- Uses Gmail app password for authentication

## Required Environment Variables

### For Production Deployment:
```
GOOGLE_SHEET_ID=1BufdY_sSFEL-Yfv6yDxlwXy7VUI_guXC1ph5ShFhFD4
GMAIL_USER=admin@lexa.lawyer
GMAIL_APP_PASSWORD=cmwhhdlxikvlisxl
GMAIL_RECIPIENTS=Rabeet.ali@lexa.lawyer
```

### Current GCP Service Account
The deployed application uses the service account:
```
970345417081-compute@developer.gserviceaccount.com
```

## Setup Instructions

### 1. Configure Google Sheets Access
- Share your Google Sheet with the service account:
  ```
  970345417081-compute@developer.gserviceaccount.com
  ```
- Grant "Editor" permissions to allow data insertion

### 2. Configure Gmail
- Enable 2-step verification on admin@lexa.lawyer
- Create an app password for the application
- Use this app password as GMAIL_APP_PASSWORD

### 3. Deploy Configuration
Update your Cloud Run service with the environment variables:
```bash
gcloud run services update lexa-landing \
  --region=asia-south1 \
  --set-env-vars="GOOGLE_SHEET_ID=1BufdY_sSFEL-Yfv6yDxlwXy7VUI_guXC1ph5ShFhFD4,GMAIL_USER=admin@lexa.lawyer,GMAIL_APP_PASSWORD=cmwhhdlxikvlisxl,GMAIL_RECIPIENTS=Rabeet.ali@lexa.lawyer"
```

## Security Notes

- The `.env` file is included in `.gitignore` to prevent committing secrets
- The application handles errors appropriately without exposing sensitive information
- Form data is validated on the server side before processing
- Uses HTTPS for all data transmission

## Testing

To test the contact form:
1. Submit data through the form on the contact page
2. Verify the data appears in your Google Sheet
3. Check that you receive email notifications at the configured recipient address