'use server';

import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
const FROM_NAME = 'Fortis Global Bank Support';

export interface SupportReplyEmailData {
    userEmail: string;
    userName: string;
    subject: string;
    message: string;
    replyMessage: string;
    replyDate: Date;
}

export async function sendSupportReplyEmail(data: SupportReplyEmailData): Promise<boolean> {
    try {
        const html = `
            <!DOCTYPE html>
            <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Support Reply</title>
                </head>
                <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #d4002a 0%, #0054a4 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                        <h1 style="color: white; margin: 0;">Fortis Global Bank</h1>
                        <p style="color: white; margin: 10px 0 0 0; font-size: 14px;">Support Center</p>
                    </div>
                    
                    <div style="background: #f9f9f9; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
                        <h2 style="color: #d4002a; margin-top: 0;">Support Reply Received</h2>
                        
                        <p>Dear ${data.userName},</p>
                        
                        <p>We have received and replied to your support request. Below is our response:</p>
                        
                        <div style="background: white; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #0054a4;">
                            <h3 style="color: #0054a4; margin-top: 0;">Your Original Request</h3>
                            <p style="margin: 0 0 10px 0;"><strong>Subject:</strong> ${data.subject}</p>
                            <p style="margin: 0; white-space: pre-wrap;">${data.message}</p>
                        </div>
                        
                        <div style="background: #e7f3ff; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #0054a4;">
                            <h3 style="color: #0054a4; margin-top: 0;">Our Response</h3>
                            <p style="margin: 0; white-space: pre-wrap;">${data.replyMessage}</p>
                            <p style="margin: 10px 0 0 0; color: #666; font-size: 12px;">
                                Replied on: ${new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(data.replyDate)}
                            </p>
                        </div>
                        
                        <div style="background: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 15px; margin: 20px 0;">
                            <p style="margin: 0; color: #856404;">
                                <strong>Next Steps:</strong> If you have any further questions or concerns, please reply to this message or contact us through your account's Help & Support page.
                            </p>
                        </div>
                        
                        <p style="margin-top: 30px;">Thank you for choosing Fortis Global Bank.</p>
                        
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
Fortis Global Bank - Support Reply Received

Dear ${data.userName},

We have received and replied to your support request. Below is our response:

Your Original Request:
Subject: ${data.subject}
${data.message}

Our Response:
${data.replyMessage}

Replied on: ${new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(data.replyDate)}

If you have any further questions or concerns, please reply to this message or contact us through your account's Help & Support page.

Thank you for choosing Fortis Global Bank.
        `.trim();

        if (!process.env.RESEND_API_KEY) {
            console.log('Email not sent: RESEND_API_KEY not configured. Email would have been sent to:', data.userEmail);
            return false;
        }

        await resend.emails.send({
            from: `${FROM_NAME} <${FROM_EMAIL}>`,
            to: data.userEmail,
            subject: `Support Reply: ${data.subject}`,
            text,
            html,
        });

        return true;
    } catch (error) {
        console.error('Error sending support reply email:', error);
        return false;
    }
}

