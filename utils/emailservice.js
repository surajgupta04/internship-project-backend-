const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// In-memory storage for test account (for development only)
let testAccount = null;

// Create transporter based on environment
const createTransporter = async () => {
  // Use test account in development
  if (process.env.NODE_ENV === 'development' || !process.env.EMAIL_HOST) {
    if (!testAccount) {
      testAccount = await nodemailer.createTestAccount();
      console.log('Ethereal test account created:', testAccount.user);
      console.log('Ethereal test password:', testAccount.pass);
    }
    
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
  }
  
  // Use real SMTP in production
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send confirmation email to candidate
const sendConfirmationEmail = async (to, name) => {
  try {
    const transporter = await createTransporter();
    
    // Read email template (if exists)
    let htmlTemplate = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Thank You for Your Application</h2>
        <p>Dear ${name},</p>
        <p>We have received your interview enrollment form and will review it shortly.</p>
        <p>Our HR team will contact you within 3-5 business days regarding the next steps.</p>
        <br>
        <p>Best regards,<br>HR Team</p>
      </div>
    `;
    
    // Try to read template file if it exists
    try {
      const templatePath = path.join(__dirname, '../templates/confirmation.html');
      if (fs.existsSync(templatePath)) {
        const templateContent = fs.readFileSync(templatePath, 'utf8');
        htmlTemplate = templateContent.replace('{{name}}', name);
      }
    } catch (error) {
      console.log('Using default email template');
    }
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@company.com',
      to: to,
      subject: 'Interview Enrollment Received',
      html: htmlTemplate
    };
    
    const info = await transporter.sendMail(mailOptions);
    
    // Log preview URL if using test account
    if (testAccount) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log('Preview URL:', previewUrl);
    }
    
    console.log('Confirmation email sent to:', to);
    return info;
  } catch (error) {
    console.error('Error sending confirmation email:', error);
    throw error;
  }
};

// Send notification email to HR
const sendNotificationEmail = async (enrollment) => {
  try {
    const transporter = await createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@company.com',
      to: process.env.HR_EMAIL || 'hr@company.com',
      subject: 'New Interview Enrollment Submission',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">New Interview Enrollment</h2>
          <p><strong>Name:</strong> ${enrollment.firstName} ${enrollment.lastName}</p>
          <p><strong>Email:</strong> ${enrollment.email}</p>
          <p><strong>Phone:</strong> ${enrollment.phone}</p>
          <p><strong>Position:</strong> ${enrollment.position}</p>
          <p><strong>Department:</strong> ${enrollment.department}</p>
          <p><strong>Experience:</strong> ${enrollment.experience} years</p>
          <p><strong>Availability:</strong> ${enrollment.availability}</p>
          <br>
          <p>Please review this application in the admin panel.</p>
        </div>
      `
    };
    
    const info = await transporter.sendMail(mailOptions);
    
    // Log preview URL if using test account
    if (testAccount) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log('HR Notification Preview URL:', previewUrl);
    }
    
    console.log('Notification email sent to HR');
    return info;
  } catch (error) {
    console.error('Error sending notification email:', error);
    throw error;
  }
};

module.exports = {
  sendConfirmationEmail,
  sendNotificationEmail
};