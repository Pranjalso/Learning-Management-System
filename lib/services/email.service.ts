import nodemailer from 'nodemailer';

// Check if email configuration is available
const isEmailConfigured = () => {
  return !!(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
};

// Create transporter only if configured
const getTransporter = () => {
  if (!isEmailConfigured()) {
    console.warn('[Email Service] Email not configured. GMAIL_USER or GMAIL_APP_PASSWORD missing.');
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
};

export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  const transporter = getTransporter();
  
  if (!transporter) {
    console.error(`[Email Service] Cannot send email to ${to}: Email service not configured.`);
    throw new Error('Email service is not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD in environment variables.');
  }

  try {
    const info = await transporter.sendMail({
      from: `"Build Beyond Studio" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`[Email Service] Email sent to ${to}. Message ID: ${info.messageId}`);
    return;
  } catch (error) {
    console.error(`[Email Service] Failed to send email to ${to}:`, error);
    throw error;
  }
}

// ─────────────────────────────────────────────
// Email Templates
// ─────────────────────────────────────────────

export function welcomeEmailTemplate(data: {
  name: string;
  courseName: string;
  courseId: string;
  batchName: string;
  whatsappLink?: string;
  portalUrl: string;
  email: string;
  password: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to Build Beyond Studio</title>
  <style>
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; 
      background: #f5f5f5; 
      margin: 0; 
      padding: 0; 
    }
    .container { 
      max-width: 600px; 
      margin: 32px auto; 
      background: #ffffff; 
      border-radius: 12px; 
      overflow: hidden; 
      box-shadow: 0 4px 12px rgba(0,0,0,0.08); 
    }
    .header { 
      background: #1a1a1a; 
      color: #ffffff; 
      padding: 32px 40px; 
      border-bottom: 4px solid #B8860B;
    }
    .header h1 { 
      margin: 0; 
      font-size: 24px; 
      font-weight: 700;
      letter-spacing: -0.5px;
    }
    .header p { 
      margin: 6px 0 0; 
      color: #aaaaaa; 
      font-size: 14px; 
    }
    .body { 
      padding: 32px 40px; 
    }
    .greeting { 
      font-size: 20px; 
      font-weight: 700; 
      color: #1a1a1a; 
      margin-bottom: 12px; 
    }
    .greeting span {
      color: #B8860B;
    }
    .sub-greeting {
      color: #666;
      font-size: 15px;
      margin-bottom: 24px;
      line-height: 1.6;
    }
    .details-table { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 20px 0; 
      border-radius: 8px;
      overflow: hidden;
    }
    .details-table tr {
      border-bottom: 1px solid #f0f0f0;
    }
    .details-table tr:last-child {
      border-bottom: none;
    }
    .details-table td { 
      padding: 12px 16px; 
      font-size: 14px; 
    }
    .details-table td:first-child { 
      color: #666; 
      width: 140px; 
      font-weight: 500;
    }
    .details-table td:last-child { 
      font-weight: 600; 
      color: #1a1a1a;
    }
    .credentials-box { 
      background: #f8f6f1; 
      border-radius: 8px; 
      padding: 20px 24px; 
      margin: 24px 0;
      border-left: 4px solid #B8860B;
    }
    .credentials-box p { 
      margin: 6px 0; 
      font-size: 14px; 
    }
    .credentials-box .label {
      color: #666;
      font-weight: 500;
    }
    .credentials-box .value {
      font-weight: 600;
      color: #1a1a1a;
      font-family: 'Courier New', monospace;
      background: #f0ede8;
      padding: 2px 8px;
      border-radius: 4px;
    }
    .btn { 
      display: inline-block; 
      background: #B8860B; 
      color: #ffffff !important; 
      text-decoration: none; 
      padding: 14px 32px; 
      border-radius: 8px; 
      font-size: 15px; 
      font-weight: 600;
      margin-top: 16px; 
      transition: background 0.3s ease;
    }
    .btn:hover {
      background: #a0750a;
    }
    .divider {
      height: 1px;
      background: #eaeaea;
      margin: 24px 0;
    }
    .footer { 
      padding: 20px 40px; 
      font-size: 12px; 
      color: #999; 
      border-top: 1px solid #eee; 
      background: #fafafa;
    }
    .footer a {
      color: #B8860B;
      text-decoration: none;
    }
    @media (max-width: 480px) {
      .header { padding: 24px 20px; }
      .body { padding: 24px 20px; }
      .footer { padding: 16px 20px; }
      .details-table td { padding: 10px 12px; font-size: 13px; }
      .details-table td:first-child { width: 100px; }
      .credentials-box { padding: 16px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✨ Build Beyond Studio</h1>
      <p>Learning Management System</p>
    </div>
    <div class="body">
      <p class="greeting">Welcome, <span>${data.name}</span>! 🎉</p>
      <p class="sub-greeting">
        Your account has been successfully created. You now have access to the Build Beyond Studio Learning Management System.
      </p>
      
      <div class="divider"></div>
      
      <p style="font-weight: 600; color: #1a1a1a; margin-bottom: 8px; font-size: 15px;">📋 Enrollment Details</p>
      <table class="details-table">
        <tr>
          <td>Course</td>
          <td><strong>${data.courseName}</strong> (${data.courseId})</td>
        </tr>
        <tr>
          <td>Batch</td>
          <td>${data.batchName}</td>
        </tr>
        ${data.whatsappLink ? `
        <tr>
          <td>WhatsApp Group</td>
          <td><a href="${data.whatsappLink}" style="color: #B8860B; text-decoration: none; font-weight: 600;">Join Group →</a></td>
        </tr>` : ''}
      </table>

      <div class="divider"></div>

      <p style="font-weight: 600; color: #1a1a1a; margin-bottom: 8px; font-size: 15px;">🔑 Login Credentials</p>
      <div class="credentials-box">
        <p><span class="label">Portal URL:</span> <a href="${data.portalUrl}" style="color: #B8860B; text-decoration: none; font-weight: 600;">${data.portalUrl}</a></p>
        <p><span class="label">Email:</span> <span class="value">${data.email}</span></p>
        <p><span class="label">Password:</span> <span class="value">${data.password}</span></p>
      </div>
      
      <p style="font-size: 13px; color: #888; margin-top: 8px;">
        💡 We recommend saving your credentials in a secure place.
      </p>

      <div style="text-align: center;">
        <a class="btn" href="${data.portalUrl}">🚀 Login to Portal</a>
      </div>
    </div>
    <div class="footer">
      <p style="margin: 0 0 4px;">
        This is an automated message from <a href="${data.portalUrl}">Build Beyond Studio</a>.
      </p>
      <p style="margin: 0; color: #bbb;">
        Please do not reply to this email. For support, contact your administrator.
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

export function teacherWelcomeEmailTemplate(data: {
  name: string;
  portalUrl: string;
  email: string;
  password: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to Build Beyond Studio — Teacher</title>
  <style>
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; 
      background: #f5f5f5; 
      margin: 0; 
      padding: 0; 
    }
    .container { 
      max-width: 600px; 
      margin: 32px auto; 
      background: #ffffff; 
      border-radius: 12px; 
      overflow: hidden; 
      box-shadow: 0 4px 12px rgba(0,0,0,0.08); 
    }
    .header { 
      background: #1a1a1a; 
      color: #ffffff; 
      padding: 32px 40px; 
      border-bottom: 4px solid #B8860B;
    }
    .header h1 { 
      margin: 0; 
      font-size: 24px; 
      font-weight: 700;
      letter-spacing: -0.5px;
    }
    .header p { 
      margin: 6px 0 0; 
      color: #aaaaaa; 
      font-size: 14px; 
    }
    .body { 
      padding: 32px 40px; 
    }
    .greeting { 
      font-size: 20px; 
      font-weight: 700; 
      color: #1a1a1a; 
      margin-bottom: 8px; 
    }
    .greeting span {
      color: #B8860B;
    }
    .sub-greeting {
      color: #666;
      font-size: 15px;
      margin-bottom: 24px;
      line-height: 1.6;
    }
    .role-badge {
      display: inline-block;
      background: #E8F5E9;
      color: #2E7D32;
      padding: 4px 16px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 600;
      margin-top: 4px;
    }
    .credentials-box { 
      background: #f8f6f1; 
      border-radius: 8px; 
      padding: 20px 24px; 
      margin: 24px 0;
      border-left: 4px solid #B8860B;
    }
    .credentials-box p { 
      margin: 8px 0; 
      font-size: 14px; 
    }
    .credentials-box .label {
      color: #666;
      font-weight: 500;
      min-width: 80px;
      display: inline-block;
    }
    .credentials-box .value {
      font-weight: 600;
      color: #1a1a1a;
      font-family: 'Courier New', monospace;
      background: #f0ede8;
      padding: 2px 10px;
      border-radius: 4px;
      word-break: break-all;
    }
    .btn { 
      display: inline-block; 
      background: #B8860B; 
      color: #ffffff !important; 
      text-decoration: none; 
      padding: 14px 32px; 
      border-radius: 8px; 
      font-size: 15px; 
      font-weight: 600;
      margin-top: 16px; 
      transition: background 0.3s ease;
    }
    .btn:hover {
      background: #a0750a;
    }
    .divider {
      height: 1px;
      background: #eaeaea;
      margin: 24px 0;
    }
    .footer { 
      padding: 20px 40px; 
      font-size: 12px; 
      color: #999; 
      border-top: 1px solid #eee; 
      background: #fafafa;
    }
    .footer a {
      color: #B8860B;
      text-decoration: none;
    }
    .feature-list {
      list-style: none;
      padding: 0;
      margin: 16px 0;
    }
    .feature-list li {
      padding: 8px 0;
      padding-left: 28px;
      position: relative;
      font-size: 14px;
      color: #444;
      border-bottom: 1px solid #f5f5f5;
    }
    .feature-list li:last-child {
      border-bottom: none;
    }
    .feature-list li::before {
      content: "✓";
      position: absolute;
      left: 0;
      color: #B8860B;
      font-weight: 700;
      font-size: 16px;
    }
    @media (max-width: 480px) {
      .header { padding: 24px 20px; }
      .body { padding: 24px 20px; }
      .footer { padding: 16px 20px; }
      .credentials-box { padding: 16px; }
      .credentials-box .value { font-size: 12px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📚 Build Beyond Studio</h1>
      <p>Teacher Portal Access</p>
    </div>
    <div class="body">
      <p class="greeting">Welcome, <span>${data.name}</span>! 👨‍🏫</p>
      <span class="role-badge">🎯 Teacher Account</span>
      
      <p class="sub-greeting">
        Your teacher account has been successfully created. You now have access to the Build Beyond Studio Learning Management System as a faculty member.
      </p>
      
      <div class="divider"></div>

      <p style="font-weight: 600; color: #1a1a1a; margin-bottom: 8px; font-size: 15px;">🔑 Your Login Credentials</p>
      <div class="credentials-box">
        <p><span class="label">Portal URL:</span> <a href="${data.portalUrl}" style="color: #B8860B; text-decoration: none; font-weight: 600;">${data.portalUrl}</a></p>
        <p><span class="label">Email:</span> <span class="value">${data.email}</span></p>
        <p><span class="label">Password:</span> <span class="value">${data.password}</span></p>
      </div>
      
      <p style="font-size: 13px; color: #888; margin-top: 4px;">
        💡 Please save your credentials in a secure place.
      </p>

      <div class="divider"></div>

      <p style="font-weight: 600; color: #1a1a1a; margin-bottom: 8px; font-size: 15px;">📋 What you can do as a teacher:</p>
      <ul class="feature-list">
        <li>View and manage your assigned batches</li>
        <li>Track student progress and performance</li>
        <li>Access course materials and resources</li>
        <li>Communicate with students via the portal</li>
        <li>Mark attendance and update student records</li>
      </ul>

      <div style="text-align: center;">
        <a class="btn" href="${data.portalUrl}">🚀 Login to Teacher Portal</a>
      </div>
    </div>
    <div class="footer">
      <p style="margin: 0 0 4px;">
        This is an automated message from <a href="${data.portalUrl}">Build Beyond Studio</a>.
      </p>
      <p style="margin: 0; color: #bbb;">
        Please do not reply to this email. For support, contact your administrator.
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}


export function certificateEmailTemplate(data: {
  name: string;
  courseName: string;
  batchName: string;
  certificateId: string;
  verificationUrl: string;
  driveViewLink?: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Certificate of Completion</title>
  <style>
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; 
      background: #f5f5f5; 
      margin: 0; 
      padding: 0; 
    }
    .container { 
      max-width: 600px; 
      margin: 32px auto; 
      background: #ffffff; 
      border-radius: 12px; 
      overflow: hidden; 
      box-shadow: 0 4px 12px rgba(0,0,0,0.08); 
    }
    .header { 
      background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
      color: #ffffff; 
      padding: 32px 40px; 
      border-bottom: 4px solid #B8860B;
    }
    .header h1 { 
      margin: 0; 
      font-size: 24px; 
      font-weight: 700;
    }
    .body { 
      padding: 32px 40px; 
    }
    .greeting { 
      font-size: 20px; 
      font-weight: 700; 
      color: #1a1a1a; 
      margin-bottom: 12px; 
    }
    .greeting span {
      color: #B8860B;
    }
    .details-table { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 20px 0; 
    }
    .details-table td { 
      padding: 10px 12px; 
      border-bottom: 1px solid #eee; 
      font-size: 14px; 
    }
    .details-table td:first-child { 
      color: #666; 
      width: 160px; 
      font-weight: 500;
    }
    .certificate-id {
      background: #f8f6f1;
      padding: 4px 12px;
      border-radius: 4px;
      font-family: 'Courier New', monospace;
      font-weight: 600;
    }
    .btn { 
      display: inline-block; 
      background: #B8860B; 
      color: #fff !important; 
      text-decoration: none; 
      padding: 12px 28px; 
      border-radius: 8px; 
      font-size: 14px; 
      font-weight: 600;
      margin: 8px 4px 0 0; 
    }
    .btn-outline { 
      background: #fff; 
      color: #1a1a1a !important; 
      border: 2px solid #1a1a1a; 
    }
    .footer { 
      padding: 20px 40px; 
      font-size: 12px; 
      color: #999; 
      border-top: 1px solid #eee; 
      background: #fafafa;
    }
    .footer a {
      color: #B8860B;
      text-decoration: none;
    }
    @media (max-width: 480px) {
      .header { padding: 24px 20px; }
      .body { padding: 24px 20px; }
      .footer { padding: 16px 20px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎓 Certificate of Completion</h1>
    </div>
    <div class="body">
      <p class="greeting">Congratulations, <span>${data.name}</span>! 🎉</p>
      <p style="color: #666; font-size: 15px; line-height: 1.6; margin-bottom: 24px;">
        You have successfully completed the <strong>${data.courseName}</strong> program. 
        Your achievement has been officially recognized and a certificate has been generated.
      </p>
      
      <table class="details-table">
        <tr>
          <td>Certificate ID</td>
          <td><span class="certificate-id">${data.certificateId}</span></td>
        </tr>
        <tr>
          <td>Course</td>
          <td><strong>${data.courseName}</strong></td>
        </tr>
        <tr>
          <td>Batch</td>
          <td>${data.batchName}</td>
        </tr>
      </table>

      <div style="margin: 24px 0; display: flex; flex-wrap: wrap; gap: 8px;">
        <a class="btn" href="${data.verificationUrl}">🔍 Verify Certificate</a>
        ${data.driveViewLink ? `<a class="btn btn-outline" href="${data.driveViewLink}">📄 Download PDF</a>` : ''}
      </div>
    </div>
    <div class="footer">
      <p style="margin: 0 0 4px;">
        This certificate can be verified at <a href="${data.verificationUrl}">${data.verificationUrl}</a>
      </p>
      <p style="margin: 0; color: #bbb;">
        This is an automated message from Build Beyond Studio.
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}