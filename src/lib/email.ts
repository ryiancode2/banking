'use server';

import { Resend } from 'resend';

// Initialize Resend client
const resend = new Resend(process.env.RESEND_API_KEY);

// Email sender configuration
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
const FROM_NAME = 'Fortis Global Bank';

export interface TransactionEmailData {
  userEmail: string;
  userName: string;
  transactionType: 'credit' | 'debit' | 'wire' | 'transfer' | 'transfer_otp';
  amount: number;
  currency: string;
  description: string;
  referenceId: string;
  accountNumber: string;
  balance: number;
  date: Date;
  recipientName?: string;
  recipientBank?: string;
  otpCode?: string;
}

export interface SecurityEmailData {
  userEmail: string;
  userName: string;
  eventType: 'login' | 'logout' | 'card_locked' | 'card_unlocked' | 'card_created' | 'card_request_approved' | 'card_request_declined' | 'password_changed' | 'suspicious_activity' | 'welcome';
  timestamp: Date;
  location?: string;
  device?: string;
  cardNumber?: string;
  expiryDate?: string;
  ipAddress?: string;
  reason?: string;
  cardType?: string;
  defaultPassword?: string;
}

export interface WelcomeEmailData {
  userEmail: string;
  userName: string;
  defaultPassword: string;
}


function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
  }).format(amount);
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export async function sendTransactionEmail(data: TransactionEmailData): Promise<boolean> {
  try {
    // Handle OTP emails separately
    if (data.transactionType === 'transfer_otp' && data.otpCode) {
      const subject = 'Transfer Verification Code';
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Verification Code</title>
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #d4002a 0%, #0054a4 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="color: white; margin: 0;">Fortis Global Bank</h1>
            </div>
            
            <div style="background: #f9f9f9; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
              <h2 style="color: #d4002a; margin-top: 0;">Transfer Verification Code</h2>
              
              <p>Dear ${data.userName},</p>
              
              <p>You have initiated a transfer of <strong>${formatCurrency(data.amount, data.currency)}</strong> to <strong>${data.description.replace('Transfer verification code for ', '')}</strong>.</p>
              
              <p>Please use the following verification code to complete your transfer:</p>
              
              <div style="background: white; padding: 30px; border-radius: 6px; margin: 30px 0; text-align: center; border: 2px solid #d4002a;">
                <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #d4002a; font-family: monospace;">
                  ${data.otpCode}
                </div>
              </div>
              
              <p style="color: #d4002a; font-weight: bold;">⚠️ This code will expire in 2 minutes</p>
              
              <p style="color: #666; font-size: 14px; margin-top: 30px;">
                If you did not initiate this transfer, please contact us immediately at 1-800-432-1000.
              </p>
              
              <p style="color: #666; font-size: 14px; margin-top: 20px;">
                For your security, never share this code with anyone.
              </p>
            </div>
          </body>
        </html>
      `;

      await resend.emails.send({
        from: FROM_EMAIL,
        to: data.userEmail,
        subject,
        html,
      });

      console.log(`Transfer OTP email sent to ${data.userEmail}`);
      return true;
    }

    const isCredit = data.transactionType === 'credit';
    const isWire = data.transactionType === 'wire';
    const subject = isCredit
      ? `Deposit Received - ${formatCurrency(data.amount, data.currency)}`
      : isWire
        ? `Wire Transfer Completed - ${formatCurrency(data.amount, data.currency)}`
        : `Transaction Alert - ${formatCurrency(data.amount, data.currency)}`;

    const transactionTypeLabel = {
      credit: 'Deposit',
      debit: 'Withdrawal',
      wire: 'Wire Transfer',
      transfer: 'Transfer',
      transfer_otp: 'Transfer OTP',
    }[data.transactionType];

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Transaction Notification</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #d4002a 0%, #0054a4 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0;">Fortis Global Bank</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
            <h2 style="color: #d4002a; margin-top: 0;">Transaction Notification</h2>
            
            <p>Dear ${data.userName},</p>
            
            <p>This email confirms a ${transactionTypeLabel.toLowerCase()} on your account:</p>
            
            <div style="background: white; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid ${isCredit ? '#00a651' : '#d4002a'};">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Type:</td>
                  <td style="padding: 8px 0;">${transactionTypeLabel}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Amount:</td>
                  <td style="padding: 8px 0; font-size: 18px; font-weight: bold; color: ${isCredit ? '#00a651' : '#d4002a'};">${isCredit ? '+' : '-'}${formatCurrency(data.amount, data.currency)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Description:</td>
                  <td style="padding: 8px 0;">${data.description}</td>
                </tr>
                ${data.recipientName ? `
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Recipient:</td>
                  <td style="padding: 8px 0;">${data.recipientName}</td>
                </tr>
                ` : ''}
                ${data.recipientBank ? `
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Bank:</td>
                  <td style="padding: 8px 0;">${data.recipientBank}</td>
                </tr>
                ` : ''}
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Account:</td>
                  <td style="padding: 8px 0;">...${data.accountNumber.slice(-4)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Reference ID:</td>
                  <td style="padding: 8px 0; font-family: monospace;">${data.referenceId}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Date & Time:</td>
                  <td style="padding: 8px 0;">${formatDate(data.date)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Available Balance:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${formatCurrency(data.balance, data.currency)}</td>
                </tr>
              </table>
            </div>
            
            ${isWire ? `
            <div style="background: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; color: #856404;"><strong>Wire Transfer Notice:</strong> International wire transfers may take 1-3 business days to be credited to the recipient's account.</p>
            </div>
            ` : ''}
            
            <p style="margin-top: 30px;">If you did not authorize this transaction, please contact us immediately at <a href="tel:1-800-432-1000" style="color: #0054a4;">1-800-432-1000</a> or visit your nearest branch.</p>
            
            <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #666; margin: 0;">
              This is an automated message. Please do not reply to this email.<br>
              Fortis Global Bank, N.A. Member FDIC. Equal Housing Lender.<br>
              © ${new Date().getFullYear()} Fortis Global Bank Corporation. All rights reserved.
            </p>
          </div>
        </body>
      </html>
    `;

    const text = `
Fortis Global Bank - Transaction Notification

Dear ${data.userName},

This email confirms a ${transactionTypeLabel.toLowerCase()} on your account:

Type: ${transactionTypeLabel}
Amount: ${isCredit ? '+' : '-'}${formatCurrency(data.amount, data.currency)}
Description: ${data.description}
${data.recipientName ? `Recipient: ${data.recipientName}\n` : ''}
${data.recipientBank ? `Bank: ${data.recipientBank}\n` : ''}
Account: ...${data.accountNumber.slice(-4)}
Reference ID: ${data.referenceId}
Date & Time: ${formatDate(data.date)}
Available Balance: ${formatCurrency(data.balance, data.currency)}

If you did not authorize this transaction, please contact us immediately at 1-800-432-1000.
    `.trim();

    // Only send email if Resend API key is configured
    if (!process.env.RESEND_API_KEY) {
      console.log('Email not sent: RESEND_API_KEY not configured. Email would have been sent to:', data.userEmail);
      console.log('Email content:', subject);
      return false;
    }

    await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: data.userEmail,
      subject,
      text,
      html,
    });

    return true;
  } catch (error) {
    console.error('Error sending transaction email:', error);
    return false;
  }
}

export async function sendSecurityEmail(data: SecurityEmailData): Promise<boolean> {
  try {
    const eventLabels: Record<SecurityEmailData['eventType'], { subject: string; severity: 'info' | 'warning' | 'alert' }> = {
      login: { subject: 'New Login Detected', severity: 'info' },
      logout: { subject: 'Account Logged Out', severity: 'info' },
      card_locked: { subject: 'Card Locked', severity: 'warning' },
      card_unlocked: { subject: 'Card Unlocked', severity: 'info' },
      card_created: { subject: 'New Debit Card Issued', severity: 'info' },
      card_request_approved: { subject: 'Card Request Approved', severity: 'info' },
      card_request_declined: { subject: 'Card Request Declined', severity: 'warning' },
      password_changed: { subject: 'Password Changed', severity: 'warning' },
      suspicious_activity: { subject: 'Security Alert', severity: 'alert' },
      welcome: { subject: 'Welcome to Fortis Global Bank', severity: 'info' },
    };

    const event = eventLabels[data.eventType];
    const severityColors = {
      info: '#0054a4',
      warning: '#ffc107',
      alert: '#d4002a',
    };

    // Special template for card request approved
    if (data.eventType === 'card_request_approved') {
      const cardTypeLabel = data.cardType ? data.cardType.charAt(0).toUpperCase() + data.cardType.slice(1) : 'Debit';
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Card Request Approved</title>
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #d4002a 0%, #0054a4 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="color: white; margin: 0;">Fortis Global Bank</h1>
            </div>
            
            <div style="background: #f9f9f9; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
              <div style="background: #d1ecf1; border: 2px solid #0054a4; border-radius: 6px; padding: 20px; margin-bottom: 20px; text-align: center;">
                <h2 style="color: #0054a4; margin: 0 0 10px 0;">✓ Your ${cardTypeLabel} Card Request Has Been Approved!</h2>
                <p style="margin: 0; color: #0c5460;">Your card request has been approved and your new ${cardTypeLabel.toLowerCase()} debit card has been created.</p>
              </div>
              
              <p>Dear ${data.userName},</p>
              
              <p>Great news! Your request for a new <strong>${cardTypeLabel}</strong> debit card has been approved. Your card has been issued and will be mailed to your registered address.</p>
              
              <div style="background: white; padding: 20px; border-radius: 6px; margin: 20px 0; border: 1px solid #ddd;">
                <h3 style="color: #0054a4; margin-top: 0;">Card Details</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; font-weight: bold; color: #666;">Card Type:</td>
                    <td style="padding: 8px 0; font-weight: bold; color: #0054a4;">${cardTypeLabel}</td>
                  </tr>
                  ${data.cardNumber ? `
                  <tr>
                    <td style="padding: 8px 0; font-weight: bold; color: #666;">Card Number:</td>
                    <td style="padding: 8px 0; font-family: monospace; font-size: 18px; font-weight: bold;">•••• •••• •••• ${data.cardNumber.slice(-4)}</td>
                  </tr>
                  ` : ''}
                  ${data.expiryDate ? `
                  <tr>
                    <td style="padding: 8px 0; font-weight: bold; color: #666;">Expiry Date:</td>
                    <td style="padding: 8px 0; font-size: 16px;">${data.expiryDate}</td>
                  </tr>
                  ` : ''}
                  <tr>
                    <td style="padding: 8px 0; font-weight: bold; color: #666;">Status:</td>
                    <td style="padding: 8px 0;"><span style="color: #00a651; font-weight: bold;">✓ Active</span></td>
                  </tr>
                </table>
              </div>
              
              <div style="background: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 15px; margin: 20px 0;">
                <p style="margin: 0; color: #856404;"><strong>📬 Delivery Information:</strong></p>
                <p style="margin: 5px 0 0 0; color: #856404;">Your ${cardTypeLabel.toLowerCase()} debit card will arrive by mail within <strong>5-7 business days</strong> at your registered address.</p>
              </div>
              
              <p style="margin-top: 30px;">If you have any questions, please contact us at <a href="tel:1-800-432-1000" style="color: #0054a4;">1-800-432-1000</a>.</p>
              
              <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
              
              <p style="font-size: 12px; color: #666; margin: 0;">
                This is an automated message. Please do not reply to this email.<br>
                Fortis Global Bank, N.A. Member FDIC. Equal Housing Lender.<br>
                © ${new Date().getFullYear()} Fortis Global Bank Corporation. All rights reserved.
              </p>
            </div>
          </body>
        </html>
      `;

      await resend.emails.send({
        from: `${FROM_NAME} <${FROM_EMAIL}>`,
        to: data.userEmail,
        subject: 'Card Request Approved - Fortis Global Bank',
        html,
      });

      return true;
    }

    // Special template for card request declined
    if (data.eventType === 'card_request_declined') {
      const cardTypeLabel = data.cardType ? data.cardType.charAt(0).toUpperCase() + data.cardType.slice(1) : 'Debit';
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Card Request Declined</title>
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #d4002a 0%, #0054a4 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="color: white; margin: 0;">Fortis Global Bank</h1>
            </div>
            
            <div style="background: #f9f9f9; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
              <div style="background: #f8d7da; border: 2px solid #d4002a; border-radius: 6px; padding: 20px; margin-bottom: 20px; text-align: center;">
                <h2 style="color: #d4002a; margin: 0 0 10px 0;">Card Request Declined</h2>
                <p style="margin: 0; color: #721c24;">Your ${cardTypeLabel} debit card request has been declined.</p>
              </div>
              
              <p>Dear ${data.userName},</p>
              
              <p>We regret to inform you that your request for a new <strong>${cardTypeLabel}</strong> debit card has been declined.</p>
              
              ${data.reason ? `
              <div style="background: white; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #d4002a;">
                <h3 style="color: #d4002a; margin-top: 0;">Reason:</h3>
                <p style="margin: 0; color: #721c24;">${data.reason}</p>
              </div>
              ` : ''}
              
              <div style="background: #e7f3ff; border-left: 4px solid #0054a4; padding: 15px; margin: 20px 0;">
                <p style="margin: 0; color: #004085;"><strong>What's Next?</strong></p>
                <ul style="margin: 10px 0 0 20px; color: #004085; padding-left: 0;">
                  <li>If you have questions about this decision, please contact us at 1-800-432-1000</li>
                  <li>You may submit a new card request at any time</li>
                  <li>Ensure your account is in good standing before requesting a new card</li>
                </ul>
              </div>
              
              <p style="margin-top: 30px;">If you believe this decision was made in error, please contact our customer service team at <a href="tel:1-800-432-1000" style="color: #0054a4;">1-800-432-1000</a>.</p>
              
              <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
              
              <p style="font-size: 12px; color: #666; margin: 0;">
                This is an automated message. Please do not reply to this email.<br>
                Fortis Global Bank, N.A. Member FDIC. Equal Housing Lender.<br>
                © ${new Date().getFullYear()} Fortis Global Bank Corporation. All rights reserved.
              </p>
            </div>
          </body>
        </html>
      `;

      await resend.emails.send({
        from: `${FROM_NAME} <${FROM_EMAIL}>`,
        to: data.userEmail,
        subject: 'Card Request Declined - Fortis Global Bank',
        html,
      });

      return true;
    }

    // Special template for card creation
    if (data.eventType === 'card_created') {
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Card Issued</title>
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #d4002a 0%, #0054a4 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="color: white; margin: 0;">Fortis Global Bank</h1>
            </div>
            
            <div style="background: #f9f9f9; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
              <div style="background: #d1ecf1; border: 2px solid #0054a4; border-radius: 6px; padding: 20px; margin-bottom: 20px; text-align: center;">
                <h2 style="color: #0054a4; margin: 0 0 10px 0;">✓ Your New Debit Card Has Been Approved!</h2>
                <p style="margin: 0; color: #0c5460;">Your card request has been approved and your new debit card has been created.</p>
              </div>
              
              <p>Dear ${data.userName},</p>
              
              <p>Great news! Your request for a new debit card has been approved. Your card has been issued and will be mailed to your registered address.</p>
              
              <div style="background: white; padding: 20px; border-radius: 6px; margin: 20px 0; border: 1px solid #ddd;">
                <h3 style="color: #0054a4; margin-top: 0;">Card Details</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  ${data.cardNumber ? `
                  <tr>
                    <td style="padding: 8px 0; font-weight: bold; color: #666;">Card Number:</td>
                    <td style="padding: 8px 0; font-family: monospace; font-size: 18px; font-weight: bold;">•••• •••• •••• ${data.cardNumber.slice(-4)}</td>
                  </tr>
                  ` : ''}
                  ${data.expiryDate ? `
                  <tr>
                    <td style="padding: 8px 0; font-weight: bold; color: #666;">Expiry Date:</td>
                    <td style="padding: 8px 0; font-size: 16px;">${data.expiryDate}</td>
                  </tr>
                  ` : ''}
                  <tr>
                    <td style="padding: 8px 0; font-weight: bold; color: #666;">Status:</td>
                    <td style="padding: 8px 0;"><span style="color: #00a651; font-weight: bold;">✓ Active</span></td>
                  </tr>
                </table>
              </div>
              
              <div style="background: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 15px; margin: 20px 0;">
                <p style="margin: 0; color: #856404;"><strong>📬 Delivery Information:</strong></p>
                <p style="margin: 5px 0 0 0; color: #856404;">Your debit card will arrive by mail within <strong>5-7 business days</strong> at your registered address. Once you receive it, you can:</p>
                <ul style="margin: 10px 0 0 20px; color: #856404; padding-left: 0;">
                  <li>Activate it through our mobile app</li>
                  <li>Call 1-800-432-1000 to activate</li>
                  <li>Use it immediately for online purchases</li>
                </ul>
              </div>
              
              <div style="background: #e7f3ff; border-left: 4px solid #0054a4; padding: 15px; margin: 20px 0;">
                <p style="margin: 0; color: #004085;"><strong>Security Tips:</strong></p>
                <ul style="margin: 10px 0 0 20px; color: #004085; padding-left: 0;">
                  <li>Sign the back of your card as soon as you receive it</li>
                  <li>Set up transaction alerts in your account settings</li>
                  <li>Never share your PIN with anyone</li>
                  <li>Report a lost or stolen card immediately</li>
                </ul>
              </div>
              
              <p style="margin-top: 30px;">If you have any questions, please contact us at <a href="tel:1-800-432-1000" style="color: #0054a4;">1-800-432-1000</a> or visit your nearest branch.</p>
              
              <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
              
              <p style="font-size: 12px; color: #666; margin: 0;">
                This is an automated message. Please do not reply to this email.<br>
                Fortis Global Bank, N.A. Member FDIC. Equal Housing Lender.<br>
                © ${new Date().getFullYear()} Fortis Global Bank Corporation. All rights reserved.
              </p>
            </div>
          </body>
        </html>
      `;

      const text = `
Fortis Global Bank - New Debit Card Issued

Dear ${data.userName},

Great news! Your request for a new debit card has been approved. Your card has been issued and will be mailed to your registered address.

Card Details:
${data.cardNumber ? `Card Number: •••• •••• •••• ${data.cardNumber.slice(-4)}\n` : ''}
${data.expiryDate ? `Expiry Date: ${data.expiryDate}\n` : ''}
Status: ✓ Active

Delivery Information:
Your debit card will arrive by mail within 5-7 business days at your registered address. Once you receive it, you can activate it through our mobile app or by calling 1-800-432-1000.

If you have any questions, please contact us at 1-800-432-1000.
      `.trim();

      if (!process.env.RESEND_API_KEY) {
        console.log('Email not sent: RESEND_API_KEY not configured. Email would have been sent to:', data.userEmail);
        return false;
      }

      await resend.emails.send({
        from: `${FROM_NAME} <${FROM_EMAIL}>`,
        to: data.userEmail,
        subject: 'Your New Debit Card Has Been Approved!',
        text,
        html,
      });

      return true;
    }

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Security Notification</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #d4002a 0%, #0054a4 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0;">Fortis Global Bank</h1>
            <p style="color: white; margin: 10px 0 0 0; font-size: 14px;">Security Center</p>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
            <div style="background: ${severityColors[event.severity]}; color: white; padding: 15px; border-radius: 6px; margin-bottom: 20px; text-align: center;">
              <h2 style="margin: 0; font-size: 20px;">${event.subject}</h2>
            </div>
            
            <p>Dear ${data.userName},</p>
            
            <p>We wanted to inform you about a security event on your account:</p>
            
            <div style="background: white; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid ${severityColors[event.severity]};">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Event:</td>
                  <td style="padding: 8px 0;">${event.subject}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Date & Time:</td>
                  <td style="padding: 8px 0;">${formatDate(data.timestamp)}</td>
                </tr>
                ${data.location ? `
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Location:</td>
                  <td style="padding: 8px 0;">${data.location}</td>
                </tr>
                ` : ''}
                ${data.device ? `
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Device:</td>
                  <td style="padding: 8px 0;">${data.device}</td>
                </tr>
                ` : ''}
                ${data.ipAddress ? `
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">IP Address:</td>
                  <td style="padding: 8px 0; font-family: monospace;">${data.ipAddress}</td>
                </tr>
                ` : ''}
                ${data.cardNumber ? `
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Card Number:</td>
                  <td style="padding: 8px 0; font-family: monospace;">...${data.cardNumber.slice(-4)}</td>
                </tr>
                ` : ''}
                ${data.expiryDate ? `
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Expiry Date:</td>
                  <td style="padding: 8px 0;">${data.expiryDate}</td>
                </tr>
                ` : ''}
                ${data.reason ? `
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Reason:</td>
                  <td style="padding: 8px 0;">${data.reason}</td>
                </tr>
                ` : ''}
              </table>
            </div>
            
            ${event.severity === 'alert' ? `
            <div style="background: #f8d7da; border: 1px solid #f5c6cb; border-radius: 6px; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; color: #721c24;"><strong>Important:</strong> ${data.reason || 'If you did not perform this action, please contact us immediately at'} <a href="tel:1-800-432-1000" style="color: #721c24; font-weight: bold;">1-800-432-1000</a>${data.reason ? '.' : ' to secure your account.'}</p>
            </div>
            ` : event.severity === 'warning' ? `
            <div style="background: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; color: #856404;">If this was not you, please review your account and contact us if needed.</p>
            </div>
            ` : ''}
            
            <p style="margin-top: 30px;">For additional security, we recommend:</p>
            <ul style="margin: 10px 0;">
              <li>Regularly reviewing your account activity</li>
              <li>Using strong, unique passwords</li>
              <li>Enabling two-factor authentication</li>
              <li>Keeping your contact information up to date</li>
            </ul>
            
            <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #666; margin: 0;">
              This is an automated security notification. Please do not reply to this email.<br>
              Fortis Global Bank, N.A. Member FDIC. Equal Housing Lender.<br>
              © ${new Date().getFullYear()} Fortis Global Bank Corporation. All rights reserved.
            </p>
          </div>
        </body>
      </html>
    `;

    const text = `
Fortis Global Bank - Security Notification

Dear ${data.userName},

We wanted to inform you about a security event on your account:

Event: ${event.subject}
Date & Time: ${formatDate(data.timestamp)}
${data.location ? `Location: ${data.location}\n` : ''}
${data.device ? `Device: ${data.device}\n` : ''}
${data.ipAddress ? `IP Address: ${data.ipAddress}\n` : ''}
${data.cardNumber ? `Card Number: ...${data.cardNumber.slice(-4)}\n` : ''}
${data.expiryDate ? `Expiry Date: ${data.expiryDate}\n` : ''}
${data.reason ? `Reason: ${data.reason}\n` : ''}

${(data.eventType as any) === 'card_created' || (data.eventType as any) === 'card_request_approved' ? 'Your new card will arrive by mail within 5-7 business days.' : 'If this was not you, please contact us immediately at 1-800-432-1000.'}
    `.trim();

    // Only send email if Resend API key is configured
    if (!process.env.RESEND_API_KEY) {
      console.log('Email not sent: RESEND_API_KEY not configured. Email would have been sent to:', data.userEmail);
      console.log('Email content:', event.subject);
      return false;
    }

    await resend.emails.send({
      from: `${FROM_NAME} Security <${FROM_EMAIL}>`,
      to: data.userEmail,
      subject: `Security Alert: ${event.subject}`,
      text,
      html,
    });

    return true;
  } catch (error) {
    console.error('Error sending security email:', error);
    return false;
  }
}

export async function sendWelcomeEmail(data: WelcomeEmailData): Promise<boolean> {
  try {
    const subject = 'Welcome to Fortis Global Bank';
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to Fortis Global Bank</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #d4002a 0%, #0054a4 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0;">Fortis Global Bank</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
            <h2 style="color: #0054a4; margin-top: 0;">Welcome to Fortis Global Bank!</h2>
            
            <p>Dear ${data.userName},</p>
            
            <p>Your account has been successfully created. You can now log in to our online banking portal to manage your accounts, cards, and transactions.</p>
            
            <div style="background: white; padding: 20px; border-radius: 6px; margin: 20px 0; border: 1px solid #ddd;">
              <h3 style="color: #0054a4; margin-top: 0;">Your Login Credentials</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Email / User ID:</td>
                  <td style="padding: 8px 0; font-weight: bold;">${data.userEmail}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; font-weight: bold; color: #666;">Temporary Password:</td>
                  <td style="padding: 8px 0; font-family: monospace; font-size: 16px;">${data.defaultPassword}</td>
                </tr>
              </table>
            </div>
            
            <div style="background: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 15px; margin: 20px 0;">
              <p style="margin: 0; color: #856404;"><strong>Security Recommendation:</strong> For your security, please change your password immediately after your first login.</p>
            </div>
            
            <p style="margin-top: 30px;">To get started, visit our website and log in using the credentials above.</p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login" style="background-color: #d4002a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">Log In to Your Account</a>
            </div>
            
            <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #666; margin: 0;">
              This is an automated message. Please do not reply to this email.<br>
              Fortis Global Bank, N.A. Member FDIC. Equal Housing Lender.<br>
              © ${new Date().getFullYear()} Fortis Global Bank Corporation. All rights reserved.
            </p>
          </div>
        </body>
      </html>
    `;

    const text = `
Welcome to Fortis Global Bank!

Dear ${data.userName},

Your account has been successfully created. 

Your Login Credentials:
Email / User ID: ${data.userEmail}
Temporary Password: ${data.defaultPassword}

For your security, please change your password immediately after your first login.

Log in here: ${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login
    `.trim();

    if (!process.env.RESEND_API_KEY) {
      console.log('Email not sent: RESEND_API_KEY not configured. Email would have been sent to:', data.userEmail);
      return false;
    }

    await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: data.userEmail,
      subject,
      text,
      html,
    });

    return true;
  } catch (error) {
    console.error('Error sending welcome email:', error);
    return false;
  }
}
