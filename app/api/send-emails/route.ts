// app/api/send-emails/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
import nodemailer from 'nodemailer';
import path from 'path';

// Validate environment variables
if (!process.env.MONGODB_URI || !process.env.DB_NAME) {
  throw new Error('MongoDB environment variables not set');
}

if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
  throw new Error('Please define EMAIL_USER and EMAIL_PASSWORD in .env.local');
}

if (!process.env.APPLICANT_NAME) {
  throw new Error('Please define APPLICANT_NAME in .env.local');
}

const MONGODB_URI: string = process.env.MONGODB_URI;
const DB_NAME: string = process.env.DB_NAME;
const COLLECTION_NAME = process.env.MONGODB_COLLECTION || 'companies';
const APPLICANT_NAME: string = process.env.APPLICANT_NAME;
const RESUME_PATH = path.join(process.cwd(), 'public', 'Vyshnave_Resume_IT_Engineer.pdf');

let cachedClient: MongoClient | null = null;

async function connectToDatabase() {
  if (cachedClient) {
    return cachedClient;
  }
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  cachedClient = client;
  return client;
}

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
    tls: {
      rejectUnauthorized: true
    },
    pool: true,
    maxConnections: 1,
    rateDelta: 2000,
    rateLimit: 1
  });
};

// Generate personalized cover letter
const generateCoverLetter = (companyName: string, jobTitle: string, applicantName: string) => {
  return `Dear Hiring Manager at ${companyName},

I hope this message finds you well.

I am writing to express my keen interest in the ${jobTitle} position at ${companyName}. As a motivated and service-oriented IT Support Engineer with 4 years of hands-on experience, I am confident that my technical expertise and customer-focused approach would make me a valuable addition to your team.

TECHNICAL EXPERTISE
• Hardware & Systems: Installation & maintenance of PCs, laptops, printers, and peripherals
• Operating Systems: Windows, Linux, macOS
• Networking: TCP/IP, DNS, DHCP, WiFi configuration, switching, basic router setup
• Software Management: Installation, updates, patching, security compliance
• Directory Services: Active Directory, user account management, permissions
• Remote Support: TeamViewer, AnyDesk, and other remote assistance tools
• Data Protection: Backup & recovery, data protection protocols
• Ticketing & Documentation: Support ticket management, incident logging, resolution tracking

CORE STRENGTHS
• First-level Technical Support & Troubleshooting
• End-user Support & Customer Satisfaction
• System Maintenance & Downtime Minimization
• Excellent Communication & Documentation Skills
• Problem-solving & Time Management
• Patience, Adaptability & Attention to Detail

KEY HIGHLIGHTS
• Resolved hardware, software, and networking issues efficiently to minimize operational downtime
• Managed user accounts and permissions using Active Directory
• Maintained and updated operating systems and applications with timely patch deployment
• Provided remote and on-site support, documenting all resolutions for knowledge base
• Assisted with network setup and troubleshooting including WiFi and switching configurations
• Guided non-technical staff through technical procedures with clear communication
• Ensured security protocol compliance across all software installations and upgrades

PROFESSIONAL EXPERIENCE
• IT Service Management Analyst - Techfriar Pvt Ltd, Kochi (Oct 2024 – Sept 2025)
  - First-level support for hardware, software, and peripheral troubleshooting
  - Active Directory management and network configuration
  
• System Admin - FindOwn Technologies Pvt Ltd, Kozhikode (April 2023 – June 2024)
  - Day-to-day IT operations, hardware setup, and security compliance
  
• Public Relations Assistant - Infolks Pvt Ltd, Palakkad (Dec 2018 – Nov 2020)
  - Media communications, content creation, and relationship management

EDUCATION & CERTIFICATIONS
• Bachelor of Technology in Computer Science and Engineering
• University of Calicut (2014-2018)
• Eranad Knowledge City Technical Campus, Kerala, India

PERSONAL DETAILS
• Current Location: Dubai, UAE
• Visa Status: Visit Visa 
• Nationality: Indian
• Passport Validity: 2028
• Languages: English (Fluent), Hindi (Fluent)
• Availability: Immediate Joiner

I am particularly drawn to ${companyName} because of your commitment to technological excellence and innovation. I am excited about the opportunity to contribute my IT support expertise to your team and help ensure seamless technical operations.

I have attached my comprehensive resume for your review. I would be delighted to discuss how my background and skills align with ${companyName}'s IT support requirements. Please let me know a convenient time for a conversation.

Thank you for your time and consideration.

Best regards,
${applicantName}
IT Support Engineer

Contact Information:
📧 Email: vyshnave@zohomail.com
📱 Mobile: +971582421633
💼 LinkedIn: linkedin.com/in/vyshnave`;
};

// Generate HTML version of cover letter
const generateHTMLCoverLetter = (companyName: string, jobTitle: string, applicantName: string) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 750px;
          margin: 0 auto;
          padding: 20px;
          background-color: #f5f5f5;
        }
        .container {
          background-color: white;
          padding: 40px;
          border-radius: 12px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        }
        .header {
          text-align: center;
          border-bottom: 3px solid #10b981;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .header h1 {
          color: #10b981;
          font-size: 26px;
          margin: 0 0 10px 0;
        }
        .header p {
          color: #666;
          margin: 0;
          font-size: 16px;
        }
        .greeting {
          font-size: 16px;
          margin-bottom: 20px;
          color: #333;
        }
        .content {
          font-size: 15px;
          margin-bottom: 18px;
          line-height: 1.7;
        }
        .section-title {
          color: #10b981;
          font-size: 16px;
          font-weight: 700;
          margin: 25px 0 12px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 2px solid #e5e7eb;
          padding-bottom: 8px;
        }
        .highlights {
          background-color: #f0fdf4;
          padding: 20px 25px;
          border-left: 4px solid #10b981;
          margin: 15px 0;
          border-radius: 4px;
        }
        .highlights ul {
          margin: 5px 0;
          padding-left: 20px;
        }
        .highlights li {
          margin: 8px 0;
          color: #047857;
        }
        .details-table {
          width: 100%;
          border-collapse: collapse;
          margin: 15px 0;
          background-color: #fafafa;
        }
        .details-table td {
          padding: 10px 15px;
          border: 1px solid #e5e7eb;
        }
        .details-table td:first-child {
          font-weight: 600;
          color: #555;
          width: 40%;
          background-color: #f0fdf4;
        }
        .closing {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 2px solid #e5e7eb;
        }
        .signature {
          font-weight: 700;
          color: #10b981;
          font-size: 18px;
          margin-bottom: 5px;
        }
        .job-title {
          color: #666;
          font-size: 14px;
          margin-bottom: 15px;
        }
        .contact-info {
          background-color: #f0fdf4;
          padding: 15px;
          border-radius: 6px;
          margin-top: 15px;
        }
        .contact-info div {
          margin: 6px 0;
          font-size: 14px;
          color: #333;
        }
        .contact-info a {
          color: #10b981;
          text-decoration: none;
        }
        .contact-info a:hover {
          text-decoration: underline;
        }
        .footer {
          margin-top: 30px;
          text-align: center;
          font-size: 12px;
          color: #999;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Application for ${jobTitle}</h1>
          <p>${companyName}</p>
        </div>
        
        <div class="greeting">
          Dear Hiring Manager at <strong>${companyName}</strong>,
        </div>
        
        <div class="content">
          <p>I hope this message finds you well.</p>
          <p>
            I am writing to express my keen interest in the <strong>${jobTitle}</strong> position at ${companyName}. 
            As a motivated and service-oriented <strong>IT Support Engineer with 4 years</strong> of hands-on experience, 
            I am confident that my technical expertise and customer-focused approach would make me a valuable addition to your team.
          </p>
        </div>
        
        <div class="section-title">💻 Technical Expertise</div>
        <div class="highlights">
          <ul>
            <li><strong>Hardware & Systems:</strong> Installation & maintenance of PCs, laptops, printers, and peripherals</li>
            <li><strong>Operating Systems:</strong> Windows, Linux, macOS</li>
            <li><strong>Networking:</strong> TCP/IP, DNS, DHCP, WiFi configuration, switching, basic router setup</li>
            <li><strong>Software Management:</strong> Installation, updates, patching, security compliance</li>
            <li><strong>Directory Services:</strong> Active Directory, user account management, permissions</li>
            <li><strong>Remote Support:</strong> TeamViewer, AnyDesk, and other remote assistance tools</li>
            <li><strong>Data Protection:</strong> Backup & recovery, data protection protocols</li>
            <li><strong>Ticketing & Documentation:</strong> Support ticket management, incident logging, resolution tracking</li>
          </ul>
        </div>

        <div class="section-title">🎯 Core Strengths</div>
        <div class="highlights">
          <ul>
            <li>First-level Technical Support & Troubleshooting</li>
            <li>End-user Support & Customer Satisfaction</li>
            <li>System Maintenance & Downtime Minimization</li>
            <li>Excellent Communication & Documentation Skills</li>
            <li>Problem-solving & Time Management</li>
            <li>Patience, Adaptability & Attention to Detail</li>
          </ul>
        </div>

        <div class="section-title">⭐ Key Highlights</div>
        <div class="highlights">
          <ul>
            <li>Resolved hardware, software, and networking issues efficiently to minimize operational downtime</li>
            <li>Managed user accounts and permissions using Active Directory</li>
            <li>Maintained and updated operating systems and applications with timely patch deployment</li>
            <li>Provided remote and on-site support, documenting all resolutions for knowledge base</li>
            <li>Assisted with network setup and troubleshooting including WiFi and switching configurations</li>
            <li>Guided non-technical staff through technical procedures with clear communication</li>
            <li>Ensured security protocol compliance across all software installations and upgrades</li>
          </ul>
        </div>

        <div class="section-title">💼 Professional Experience</div>
        <div class="highlights">
          <p style="margin: 8px 0;"><strong>IT Service Management Analyst</strong> - Techfriar Pvt Ltd, Kochi (Oct 2024 – Sept 2025)</p>
          <ul style="margin-top: 5px;">
            <li>First-level support for hardware, software, and peripheral troubleshooting</li>
            <li>Active Directory management and network configuration</li>
          </ul>
          
          <p style="margin: 15px 0 8px 0;"><strong>System Admin</strong> - FindOwn Technologies Pvt Ltd, Kozhikode (April 2023 – June 2024)</p>
          <ul style="margin-top: 5px;">
            <li>Day-to-day IT operations, hardware setup, and security compliance</li>
          </ul>
          
          <p style="margin: 15px 0 8px 0;"><strong>Public Relations Assistant</strong> - Infolks Pvt Ltd, Palakkad (Dec 2018 – Nov 2020)</p>
          <ul style="margin-top: 5px;">
            <li>Media communications, content creation, and relationship management</li>
          </ul>
        </div>

        <div class="section-title">🎓 Education</div>
        <div class="highlights">
          <p style="margin: 5px 0;"><strong>Bachelor of Technology in Computer Science and Engineering</strong></p>
          <p style="margin: 5px 0; color: #666;">University of Calicut (2014-2018)</p>
          <p style="margin: 5px 0; color: #666;">Eranad Knowledge City Technical Campus, Kerala, India</p>
        </div>

        <div class="section-title">📋 Personal Details</div>
        <table class="details-table">
          <tr>
            <td>Total Experience</td>
            <td>4 Years in IT Support</td>
          </tr>
          <tr>
            <td>Current Location</td>
            <td>Dubai, UAE</td>
          </tr>
          <tr>
            <td>Visa Status</td>
            <td>Visit Visa </td>
          </tr>
          <tr>
            <td>Nationality</td>
            <td>Indian</td>
          </tr>
          <tr>
            <td>Passport Validity</td>
            <td>2028</td>
          </tr>
          <tr>
            <td>Languages</td>
            <td>English (Fluent), Hindi (Fluent)</td>
          </tr>
          <tr>
            <td>Availability</td>
            <td>Immediate Joiner</td>
          </tr>
        </table>
        
        <div class="content">
          <p>
            I am particularly drawn to ${companyName} because of your commitment to technological excellence and innovation. 
            I am excited about the opportunity to contribute my IT support expertise to your team and help ensure seamless 
            technical operations.
          </p>
          
          <p>
            I have attached my comprehensive resume for your review. I would be delighted to discuss how my 
            background and skills align with ${companyName}'s IT support requirements. Please let me know a convenient time 
            for a conversation.
          </p>
          
          <p>Thank you for your time and consideration.</p>
        </div>
        
        <div class="closing">
          <div class="signature">Best regards,<br>${applicantName}</div>
          <div class="job-title">IT Support Engineer</div>
          
          <div class="contact-info">
            <div><strong>📧 Email:</strong> <a href="mailto:vyshnave@zohomail.com">vyshnave@zohomail.com</a></div>
            <div><strong>📱 Mobile:</strong> <a href="tel:+971582421633">+971 58 242 1633</a></div>
            <div><strong>💼 LinkedIn:</strong> <a href="https://linkedin.com/in/vyshnave" target="_blank">linkedin.com/in/vyshnave</a></div>
          </div>
        </div>
        
        <div class="footer">
          Resume attached • Available for immediate joining • Based in Dubai, UAE
        </div>
      </div>
    </body>
    </html>
  `;
};

// POST: Send emails to companies
export async function POST(request: NextRequest) {
  console.log('📧 POST: Starting email sending process...');
  
  try {
    const client = await connectToDatabase();
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION_NAME);

    // Get companies that have email and haven't been sent mail yet
    const companies = await collection
      .find({
        companyMail: { $exists: true, $ne: null, $nin: ['', null] },
        mailSent: { $ne: 'Sent' }
      })
      .sort({ serialNo: 1 })
      .toArray();

    console.log(`📊 Found ${companies.length} companies to email`);

    if (companies.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No companies to email',
        sent: 0,
        failed: 0,
        results: []
      });
    }

    const transporter = createTransporter();
    let sentCount = 0;
    let failedCount = 0;
    const results = [];

    for (const company of companies) {
      try {
        // Add delay between emails to avoid rate limiting (5-10 seconds)
        if (sentCount > 0) {
          const delay = 5000 + Math.random() * 5000; // 5-10 seconds random delay
          await new Promise(resolve => setTimeout(resolve, delay));
        }

        const coverLetterText = generateCoverLetter(
          company.companyName,
          company.companyDetail,
          APPLICANT_NAME
        );

        const coverLetterHTML = generateHTMLCoverLetter(
          company.companyName,
          company.companyDetail,
          APPLICANT_NAME
        );

        const mailOptions = {
          from: {
            name: `${APPLICANT_NAME} - IT Support Engineer`,
            address: process.env.EMAIL_USER!
          },
          to: company.companyMail,
          subject: `IT Support Engineer Application - ${company.companyDetail} Position`,
          text: coverLetterText,
          html: coverLetterHTML,
          attachments: [
            {
              filename: `${APPLICANT_NAME.replace(/\s+/g, '_')}_Resume_IT_Engineer.pdf`,
              path: RESUME_PATH
            }
          ]
        };

        await transporter.sendMail(mailOptions);

        // Update database to mark email as sent
        await collection.updateOne(
          { _id: company._id },
          {
            $set: {
              mailSent: 'Sent',
              mailSentAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          }
        );

        sentCount++;
        results.push({
          company: company.companyName,
          email: company.companyMail,
          status: 'sent'
        });

        console.log(`✓ Email sent to ${company.companyName} (${company.companyMail})`);
      } catch (error) {
        failedCount++;
        results.push({
          company: company.companyName,
          email: company.companyMail,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        console.error(`✗ Failed to send email to ${company.companyMail}:`, error);
      }
    }

    console.log(`✅ Email process complete: ${sentCount} sent, ${failedCount} failed`);

    return NextResponse.json({
      success: true,
      message: `Emails sent: ${sentCount}, Failed: ${failedCount}`,
      sent: sentCount,
      failed: failedCount,
      results
    });
  } catch (error) {
    console.error('❌ Error in email sending:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to send emails',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// GET: Check email sending status
export async function GET(request: NextRequest) {
  console.log('📊 GET: Fetching email statistics...');
  
  try {
    const client = await connectToDatabase();
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION_NAME);

    const totalWithEmail = await collection.countDocuments({
      companyMail: { $exists: true, $nin: [null, ''] }
    });

    const sentEmails = await collection.countDocuments({
      companyMail: { $exists: true, $nin: [null, ''] },
      mailSent: 'Sent'
    });

    const pendingEmails = await collection.countDocuments({
      companyMail: { $exists: true, $nin: [null, ''] },
      mailSent: { $ne: 'Sent' }
    });

    console.log(`📊 Stats - Total: ${totalWithEmail}, Sent: ${sentEmails}, Pending: ${pendingEmails}`);

    return NextResponse.json({
      success: true,
      stats: {
        totalWithEmail,
        sentEmails,
        pendingEmails
      }
    }, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      }
    });
  } catch (error) {
    console.error('❌ Error fetching email stats:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch stats',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}