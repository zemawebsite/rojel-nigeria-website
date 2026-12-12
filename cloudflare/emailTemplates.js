/**
 * Rojel Nigeria Limited — Branded HTML Email Templates
 * Matches the Rojel Neo-Brutalist Carbon (#141417) + Gold (#F5C400) + Warm Cream (#FFFBEF) system.
 * Uses table-based layout & inline styles for full Gmail, Outlook, and Apple Mail compatibility.
 */

function escapeHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapRojelLayout({ preheader, badge, headline, bodyHtml, footerNote }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(headline)}</title>
</head>
<body style="margin:0;padding:0;background-color:#FFFBEF;font-family:'Segoe UI',Arial,Helvetica,sans-serif;color:#1E1E1E;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(preheader || headline)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFBEF;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:3px solid #1E1E1E;border-radius:18px;overflow:hidden;box-shadow:0 8px 0 #1E1E1E;">
          <!-- Header -->
          <tr>
            <td style="background-color:#141417;padding:22px 28px;border-bottom:4px solid #F5C400;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle" width="52">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:44px;height:44px;border:3px solid #F5C400;background-color:#141417;">
                      <tr>
                        <td width="50%" align="right" valign="middle" style="background-color:#141417;color:#FFFFFF;font-family:Georgia,serif;font-size:24px;font-weight:bold;padding-right:1px;line-height:1;">R</td>
                        <td width="50%" align="left" valign="middle" style="background-color:#F5C400;color:#141417;font-family:Georgia,serif;font-size:11px;font-weight:bold;padding-left:2px;line-height:1;">NL</td>
                      </tr>
                    </table>
                  </td>
                  <td valign="middle" style="padding-left:12px;">
                    <div style="font-size:18px;font-weight:800;letter-spacing:0.04em;color:#FFFFFF;line-height:1.1;">ROJEL NIG. LTD</div>
                    <div style="font-size:10px;font-weight:700;letter-spacing:0.14em;color:#F5C400;margin-top:3px;text-transform:uppercase;">ENGINEERS &bull; MANUFACTURERS &bull; MERCHANTS</div>
                  </td>
                  <td valign="middle" align="right">
                    <span style="display:inline-block;background-color:#F5C400;color:#1E1E1E;font-size:10px;font-weight:800;letter-spacing:0.08em;padding:5px 10px;border-radius:999px;text-transform:uppercase;">${escapeHtml(badge)}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:30px 28px 26px 28px;background-color:#FFFFFF;">
              <h1 style="margin:0 0 14px 0;font-size:24px;line-height:1.2;font-weight:800;color:#1E1E1E;">${escapeHtml(headline)}</h1>
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#FFF5D6;padding:18px 28px;border-top:3px solid #1E1E1E;">
              <p style="margin:0 0 6px 0;font-size:12px;line-height:1.5;color:#1E1E1E;font-weight:700;">
                Rojel Nigeria Limited &mdash; Major Construction Works &amp; Engineering
              </p>
              <p style="margin:0 0 6px 0;font-size:11.5px;line-height:1.5;color:#52525B;">
                Head Office: KM 8 Enugu-Abakaliki Expressway, Enugu, Enugu State, Nigeria<br />
                Phone: +234 (0) 803 309 7772 &bull; Email: rojelnigeria@gmail.com
              </p>
              ${footerNote ? `<p style="margin:8px 0 0 0;font-size:11px;color:#71717A;">${escapeHtml(footerNote)}</p>` : ''}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildOtpEmail({ name = 'Administrator', otp = '482915', expiresMinutes = 5 }) {
  const digits = String(otp).split('').join(' ');
  const subject = `${otp} is your Rojel Nigeria verification code`;
  const html = wrapRojelLayout({
    preheader: `Your 6-digit Rojel Admin verification code is ${otp}. Valid for ${expiresMinutes} minutes.`,
    badge: 'SECURITY OTP',
    headline: 'Your 6-Digit Verification Code',
    bodyHtml: `
      <p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#3F3F46;">
        Hello <strong>${escapeHtml(name)}</strong>, use the one-time verification code below to complete your sign-in to the <strong>Rojel Nigeria Limited</strong> Admin Portal.
      </p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:20px 0;">
        <tr>
          <td align="center" style="background-color:#141417;border:3px solid #1E1E1E;border-radius:14px;padding:24px 16px;">
            <div style="font-size:11px;font-weight:700;letter-spacing:0.16em;color:#FFE7A5;text-transform:uppercase;margin-bottom:10px;">ONE-TIME PASSCODE</div>
            <div style="font-family:'Courier New',Courier,monospace;font-size:38px;font-weight:800;letter-spacing:0.22em;color:#F5C400;line-height:1.1;">${escapeHtml(digits)}</div>
            <div style="margin-top:14px;display:inline-block;background-color:#F5C400;color:#141417;font-size:11px;font-weight:800;letter-spacing:0.08em;padding:5px 12px;border-radius:999px;text-transform:uppercase;">
              EXPIRES IN ${expiresMinutes} MINUTES
            </div>
          </td>
        </tr>
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFBEF;border:2px solid #1E1E1E;border-radius:12px;">
        <tr>
          <td style="padding:14px 16px;font-size:13px;line-height:1.55;color:#3F3F46;">
            <strong>Security Notice:</strong> This code works once and expires automatically after <strong>${expiresMinutes} minutes</strong>. Never share this code with anyone. If you did not request this sign-in, you can safely ignore this email.
          </td>
        </tr>
      </table>
    `,
    footerNote: 'Automated security message from Rojel Nigeria Limited.',
  });
  return { subject, html };
}

export function buildAdminWelcomeEmail({
  name = 'Team Member',
  email = 'staff@rojelnigeria.com',
  role = 'Administrator',
  portalUrl = 'https://zemawebsite.github.io/rojel-nigeria-website/admin',
}) {
  const subject = 'Welcome to the Rojel Nigeria Limited Admin Portal';
  const html = wrapRojelLayout({
    preheader: 'Your Rojel Nigeria Limited administrator account has been created.',
    badge: 'ADMIN INVITE',
    headline: 'Your Admin Account Is Ready',
    bodyHtml: `
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#3F3F46;">
        Hello <strong>${escapeHtml(name)}</strong>, an administrator account has been created for you on the <strong>Rojel Nigeria Limited</strong> website management portal.
      </p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFBEF;border:2.5px solid #1E1E1E;border-radius:12px;margin:18px 0;">
        <tr>
          <td style="padding:16px 18px;font-size:14px;line-height:1.7;color:#1E1E1E;">
            <strong>Login Email:</strong> ${escapeHtml(email)}<br />
            <strong>Assigned Role:</strong> ${escapeHtml(role)}<br />
            <strong>Security Verification:</strong> 6-Digit Email OTP (5-minute validity)
          </td>
        </tr>
      </table>

      <p style="margin:0 0 22px 0;font-size:14px;line-height:1.6;color:#52525B;">
        Sign in using your email and the password shared by your administrator. For your security, a fresh 6-digit verification code will be sent to this email address each time you log in.
      </p>

      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="background-color:#F5C400;border:3px solid #1E1E1E;border-radius:999px;box-shadow:0 4px 0 #1E1E1E;">
            <a href="${escapeHtml(portalUrl)}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:800;color:#1E1E1E;text-decoration:none;letter-spacing:0.04em;text-transform:uppercase;">
              Open Admin Portal &rarr;
            </a>
          </td>
        </tr>
      </table>
    `,
    footerNote: 'Sent by Rojel Nigeria Limited Admin Management.',
  });
  return { subject, html };
}

export function buildQuoteClientEmail({
  name = 'Valued Client',
  org = '',
  discipline = 'EPC Contract Services',
  terrain = 'Onshore',
  hub = 'Enugu (HQ)',
  notes = '',
}) {
  const subject = `Project Brief Received — Rojel Nigeria Limited (${discipline})`;
  const html = wrapRojelLayout({
    preheader: `We have received your engineering project brief for ${discipline}.`,
    badge: 'QUOTE RECEIVED',
    headline: 'We Have Received Your Project Brief',
    bodyHtml: `
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#3F3F46;">
        Dear <strong>${escapeHtml(name)}</strong>${org ? ` (${escapeHtml(org)})` : ''}, thank you for contacting <strong>Rojel Nigeria Limited</strong>. Our engineering and commercial desk has logged your project request and will follow up promptly.
      </p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFBEF;border:2.5px solid #1E1E1E;border-radius:12px;margin:18px 0;">
        <tr>
          <td style="padding:16px 18px;font-size:14px;line-height:1.75;color:#1E1E1E;">
            <strong>Engineering Discipline:</strong> ${escapeHtml(discipline)}<br />
            <strong>Site Terrain:</strong> ${escapeHtml(terrain)}<br />
            <strong>Preferred Regional Hub:</strong> ${escapeHtml(hub)}
            ${notes ? `<br /><strong>Project Notes:</strong> ${escapeHtml(notes)}` : ''}
          </td>
        </tr>
      </table>

      <p style="margin:0;font-size:14px;line-height:1.6;color:#52525B;">
        For urgent tender timelines or site mobilization inquiries, you may call our Head Office directly on <strong>+234 (0) 803 309 7772</strong>.
      </p>
    `,
    footerNote: 'Thank you for trusting Rojel Nigeria Limited — Built to Endure.',
  });
  return { subject, html };
}

export function buildQuoteTeamAlertEmail({
  name = 'Client',
  org = '',
  contact = '',
  discipline = 'EPC Contract Services',
  terrain = 'Onshore',
  hub = 'Enugu (HQ)',
  notes = '',
  portalUrl = 'https://zemawebsite.github.io/rojel-nigeria-website/admin',
}) {
  const subject = `New Project Quote Request: ${discipline} — ${name}`;
  const html = wrapRojelLayout({
    preheader: `New tender brief from ${name} (${discipline} / ${terrain}).`,
    badge: 'NEW TENDER BRIEF',
    headline: 'New Project Brief Submitted',
    bodyHtml: `
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#3F3F46;">
        A new engineering quote request was submitted on the <strong>Rojel Nigeria Limited</strong> website.
      </p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#141417;border:3px solid #1E1E1E;border-radius:12px;margin:18px 0;color:#FFFFFF;">
        <tr>
          <td style="padding:18px 20px;font-size:14px;line-height:1.8;color:#F4F4F5;">
            <strong style="color:#F5C400;">Client Name:</strong> ${escapeHtml(name)}<br />
            <strong style="color:#F5C400;">Organization:</strong> ${escapeHtml(org || 'Not specified')}<br />
            <strong style="color:#F5C400;">Contact:</strong> ${escapeHtml(contact || 'Not specified')}<br />
            <strong style="color:#F5C400;">Discipline:</strong> ${escapeHtml(discipline)}<br />
            <strong style="color:#F5C400;">Terrain &amp; Hub:</strong> ${escapeHtml(terrain)} &bull; ${escapeHtml(hub)}
            ${notes ? `<br /><strong style="color:#F5C400;">Scope Notes:</strong> ${escapeHtml(notes)}` : ''}
          </td>
        </tr>
      </table>

      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="background-color:#F5C400;border:3px solid #1E1E1E;border-radius:999px;box-shadow:0 4px 0 #1E1E1E;">
            <a href="${escapeHtml(portalUrl)}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:800;color:#1E1E1E;text-decoration:none;letter-spacing:0.04em;text-transform:uppercase;">
              Review in Admin Inbox &rarr;
            </a>
          </td>
        </tr>
      </table>
    `,
    footerNote: 'Automated tender alert from Rojel Nigeria Limited.',
  });
  return { subject, html };
}

export function buildConsultationClientEmail({
  name = 'Valued Client',
  email = '',
  phone = '',
  office = 'Enugu Head Office (KM 8 Enugu–Abakaliki Exp.)',
  date = '',
  time = '',
  reason = '',
}) {
  const subject = 'Consultation Request Received — Rojel Nigeria Limited';
  const html = wrapRojelLayout({
    preheader: 'We have received your physical consultation request and our team is reviewing it.',
    badge: 'CONSULTATION LOGGED',
    headline: 'Your Consultation Request Has Been Received',
    bodyHtml: `
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#3F3F46;">
        Dear <strong>${escapeHtml(name)}</strong>, thank you for booking a consultation with <strong>Rojel Nigeria Limited</strong>. Our admin and engineering desk has received your details and is actively reviewing your request.
      </p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFBEF;border:2.5px solid #1E1E1E;border-radius:12px;margin:18px 0;">
        <tr>
          <td style="padding:16px 18px;font-size:14px;line-height:1.8;color:#1E1E1E;">
            <strong>Full Name:</strong> ${escapeHtml(name)}<br />
            ${email ? `<strong>Email:</strong> ${escapeHtml(email)}<br />` : ''}
            ${phone ? `<strong>Phone Number:</strong> ${escapeHtml(phone)}<br />` : ''}
            <strong>Selected Office:</strong> ${escapeHtml(office)}<br />
            ${date ? `<strong>Preferred Date:</strong> ${escapeHtml(date)}<br />` : ''}
            ${time ? `<strong>Preferred Time:</strong> ${escapeHtml(time)}<br />` : ''}
            ${reason ? `<strong>Reason for Consultation:</strong> ${escapeHtml(reason)}` : ''}
          </td>
        </tr>
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#141417;border:2.5px solid #1E1E1E;border-radius:12px;margin:16px 0;">
        <tr>
          <td style="padding:14px 16px;font-size:13.5px;line-height:1.6;color:#F4F4F5;">
            <strong style="color:#F5C400;">What Happens Next:</strong> Our administrator has seen your request and is working on it. You will receive all confirmation details and further updates directly in this email inbox.
          </td>
        </tr>
      </table>
    `,
    footerNote: 'Thank you for choosing Rojel Nigeria Limited — Major Construction Works & Engineering.',
  });
  return { subject, html };
}

export function buildConsultationStatusEmail({
  name = 'Valued Client',
  status = 'Reviewing',
  discipline = 'Physical Consultation',
  notes = '',
}) {
  const subject = `Update on Your Rojel Nigeria Request — Status: ${status}`;
  const html = wrapRojelLayout({
    preheader: `Your Rojel Nigeria Limited request status has been updated to: ${status}.`,
    badge: String(status).toUpperCase(),
    headline: `Your Request Status: ${status}`,
    bodyHtml: `
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#3F3F46;">
        Hello <strong>${escapeHtml(name)}</strong>, this is an update from the <strong>Rojel Nigeria Limited</strong> engineering desk regarding your request (<strong>${escapeHtml(discipline)}</strong>).
      </p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFBEF;border:2.5px solid #1E1E1E;border-radius:12px;margin:18px 0;">
        <tr>
          <td style="padding:16px 18px;font-size:14px;line-height:1.75;color:#1E1E1E;">
            <strong>Current Status:</strong> <span style="background:#F5C400;padding:2px 8px;border-radius:6px;font-weight:800;">${escapeHtml(status)}</span>
            ${notes ? `<br /><br /><strong>Reference Details:</strong><br />${escapeHtml(notes).replace(/\n/g, '<br />')}` : ''}
          </td>
        </tr>
      </table>

      <p style="margin:0;font-size:14px;line-height:1.6;color:#52525B;">
        We will continue to keep you updated via email. For urgent inquiries, call us on <strong>+234 (0) 803 309 7772</strong>.
      </p>
    `,
    footerNote: 'Automated status notification from Rojel Nigeria Limited.',
  });
  return { subject, html };
}

export function buildNewsletterWelcomeEmail({ name = 'Subscriber' }) {
  const subject = 'Welcome to Rojel Nigeria Limited Updates & Newsletter';
  const html = wrapRojelLayout({
    preheader: 'You are now subscribed to Rojel Nigeria Limited project updates and engineering dispatches.',
    badge: 'NEWSLETTER',
    headline: 'You’re Subscribed to Rojel Updates',
    bodyHtml: `
      <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#3F3F46;">
        Hello <strong>${escapeHtml(name)}</strong>, thank you for subscribing to the official <strong>Rojel Nigeria Limited</strong> newsletter.
      </p>
      <p style="margin:0;font-size:14.5px;line-height:1.6;color:#52525B;">
        You will receive updates on major construction completions, new engineering capabilities, tender milestones, and company announcements across Enugu, Port Harcourt, and Abuja.
      </p>
    `,
    footerNote: 'You received this because you subscribed on the Rojel Nigeria Limited website.',
  });
  return { subject, html };
}

export function buildNewsletterBroadcastEmail({
  badge = 'NEWSLETTER',
  headline = 'Rojel Nigeria Limited Update',
  message = '',
  ctaLabel = 'Visit Rojel Website',
  ctaUrl = 'https://zemawebsite.github.io/rojel-nigeria-website/',
}) {
  const subject = headline;
  const formattedBody = escapeHtml(message).replace(/\n/g, '<br />');
  const html = wrapRojelLayout({
    preheader: headline,
    badge,
    headline,
    bodyHtml: `
      <div style="margin:0 0 22px 0;font-size:15px;line-height:1.7;color:#27272A;">
        ${formattedBody}
      </div>
      ${
        ctaLabel && ctaUrl
          ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="background-color:#F5C400;border:3px solid #1E1E1E;border-radius:999px;box-shadow:0 4px 0 #1E1E1E;">
                  <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:800;color:#1E1E1E;text-decoration:none;letter-spacing:0.04em;text-transform:uppercase;">
                    ${escapeHtml(ctaLabel)} &rarr;
                  </a>
                </td>
              </tr>
            </table>`
          : ''
      }
    `,
    footerNote: 'Rojel Nigeria Limited Official Dispatch.',
  });
  return { subject, html };
}
