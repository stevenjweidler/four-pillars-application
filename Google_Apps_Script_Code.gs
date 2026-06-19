const OWNER_EMAIL = 'stevenjweidler@gmail.com';

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    const fields = payload.fields || {};
    const applicantName = fields['Full Legal Name'] || 'Applicant';
    const applicantEmail = fields.email || fields['Email Address'] || payload.applicantEmail || '';

    let body = 'New Four Pillars Capital Application\n\n';
    body += 'Submitted At: ' + (payload.submittedAt || new Date()) + '\n\n';
    Object.keys(fields).forEach(function(key) {
      if (key !== 'Application Summary') {
        body += key + ': ' + fields[key] + '\n';
      }
    });

    const attachments = [];
    if (payload.dlFront && payload.dlFront.dataUrl) {
      const parts = payload.dlFront.dataUrl.split(',');
      const base64 = parts.length > 1 ? parts[1] : parts[0];
      const bytes = Utilities.base64Decode(base64);
      attachments.push(Utilities.newBlob(
        bytes,
        payload.dlFront.mimeType || 'application/octet-stream',
        payload.dlFront.filename || 'drivers-license-front'
      ));
    }

    GmailApp.sendEmail(OWNER_EMAIL, 'New Four Pillars Capital Application - ' + applicantName, body, {
      name: 'Four Pillars Capital Application',
      attachments: attachments
    });

    if (applicantEmail) {
      GmailApp.sendEmail(
        applicantEmail,
        'Four Pillars Capital Application Received',
        'Thank you for applying with Four Pillars Capital LLC. Your application was received. Average review time is 46 minutes. A member of our team will contact you shortly.',
        { name: 'Four Pillars Capital LLC' }
      );
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    GmailApp.sendEmail(OWNER_EMAIL, 'Four Pillars Application Error', String(err));
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
