import { google } from 'googleapis';
import nodemailer from 'nodemailer';
import type { APIRoute } from 'astro';

export const prerender = false;

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

function getGoogleAuth() {
  const credentials = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;

  if (!credentials) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_KEY environment variable is not set');
  }

  const auth = new google.auth.GoogleAuth({
    credentials: JSON.parse(credentials),
    scopes: SCOPES,
  });
  return auth;
}

async function appendToSheet(data: {
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
  timestamp: string;
}) {
  const auth = getGoogleAuth();
  const sheets = google.sheets({ version: 'v4', auth });

  const values = [
    [
      data.timestamp,
      data.name,
      data.company,
      data.email,
      data.phone,
      data.message,
    ],
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: 'Sheet1!A:F',
    valueInputOption: 'RAW',
    requestBody: {
      values,
    },
  });
}

async function sendEmail(data: {
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
}) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  const emailContent = `
New Contact Form Submission

Name: ${data.name}
Company: ${data.company}
Email: ${data.email}
Phone: ${data.phone}

Message:
${data.message}
  `.trim();

  const recipients = process.env.GMAIL_RECIPIENTS || process.env.GMAIL_USER;

  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to: recipients,
    subject: 'New Contact Form Submission',
    text: emailContent,
  });
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const formData = await request.json();

    // Validate required fields
    if (!formData.name || !formData.email || !formData.company || !formData.phone || !formData.message) {
      return new Response(
        JSON.stringify({ error: 'All fields are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      return new Response(
        JSON.stringify({ error: 'Please enter a valid email address' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const timestamp = new Date().toISOString();

    // Save to Google Sheets and send email
    await Promise.all([
      appendToSheet({
        name: formData.name,
        company: formData.company,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        timestamp,
      }),
      sendEmail({
        name: formData.name,
        company: formData.company,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
      })
    ]);

    return new Response(
      JSON.stringify({ message: 'Form submitted successfully' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error processing contact form:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};