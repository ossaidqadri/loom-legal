import { google } from 'googleapis';
import nodemailer from 'nodemailer';
import type { APIRoute } from 'astro';

export const prerender = false;

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

function getGoogleAuth() {
  const credentials = import.meta.env.GOOGLE_SERVICE_ACCOUNT_KEY || process.env.GOOGLE_SERVICE_ACCOUNT_KEY;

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
  email: string;
  timestamp: string;
}) {
  const auth = getGoogleAuth();
  const sheets = google.sheets({ version: 'v4', auth });

  const values = [
    [
      data.timestamp,
      data.email,
    ],
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId: import.meta.env.GOOGLE_SHEET_ID || process.env.GOOGLE_SHEET_ID,
    range: 'Sheet1!A:B',
    valueInputOption: 'RAW',
    requestBody: {
      values,
    },
  });
}

async function sendEmail(data: {
  email: string;
}) {
  const gmailUser = import.meta.env.GMAIL_USER || process.env.GMAIL_USER;
  const gmailPassword = import.meta.env.GMAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD;

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailPassword,
    },
  });

  const emailContent = `
New Waitlist Signup

Email: ${data.email}
  `.trim();

  const recipients = import.meta.env.GMAIL_RECIPIENTS || process.env.GMAIL_RECIPIENTS || gmailUser;

  await transporter.sendMail({
    from: gmailUser,
    to: recipients,
    subject: 'New Waitlist Signup',
    text: emailContent,
  });
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const formData = await request.json();

    // Validate required fields
    if (!formData.email) {
      return new Response(
        JSON.stringify({ error: 'Email is required' }),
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
        email: formData.email,
        timestamp,
      }),
      sendEmail({
        email: formData.email,
      })
    ]);

    return new Response(
      JSON.stringify({ message: 'Successfully joined the waitlist!' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error processing waitlist signup:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};