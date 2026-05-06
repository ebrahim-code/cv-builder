const express = require('express');
const puppeteer = require('puppeteer');
const { CVData, Transaction } = require('../models');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.get('/cv', authMiddleware, async (req, res) => {
  try {
    // 1. Verify user has a verified transaction
    // const transaction = await Transaction.findOne({ 
    //   where: { userId: req.user.id, status: 'verified' } 
    // });

    // if (!transaction && req.user.role !== 'admin') {
    //   return res.status(403).json({ message: 'No verified payment found. Please purchase a package first.' });
    // }

    // 2. Fetch CV Data & Template
    const cvData = await CVData.findOne({ where: { userId: req.user.id } });
    if (!cvData) {
      return res.status(404).json({ message: 'No CV data found' });
    }
    
    let htmlTemplate = '';
    if (cvData.templateId) {
      const { Template } = require('../models');
      const template = await Template.findByPk(cvData.templateId);
      if (template) htmlTemplate = template.htmlContent;
    }

    const { personalInfo, education, experience, skills } = cvData;

    // Default template if none selected or found
    if (!htmlTemplate) {
      htmlTemplate = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; margin: 40px; color: #333; line-height: 1.6; }
            .header { display: flex; align-items: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
            .photo { width: 100px; height: 100px; border-radius: 50%; object-fit: cover; margin-right: 20px; }
            .info h1 { margin: 0; color: #1e3a8a; font-size: 32px; }
            .contact { font-size: 14px; color: #64748b; margin-top: 5px; }
            .section { margin-top: 30px; }
            .section-title { font-size: 20px; color: #2563eb; border-bottom: 1px solid #cbd5e1; margin-bottom: 15px; padding-bottom: 5px; font-weight: bold; }
            .item { margin-bottom: 20px; }
            .item-title { font-size: 16px; font-weight: bold; color: #1e293b; }
            .item-subtitle { font-size: 14px; color: #475569; font-style: italic; }
            .item-desc { font-size: 14px; margin-top: 8px; color: #334155; }
            .skills { display: flex; flex-wrap: wrap; gap: 8px; }
            .skill-badge { background: #e2e8f0; padding: 4px 10px; border-radius: 15px; font-size: 13px; }
          </style>
        </head>
        <body>
          <div class="header">
            {{#if photoUrl}}<img src="{{photoUrl}}" class="photo" />{{/if}}
            <div class="info">
              <h1>{{fullName}}</h1>
              <div class="contact">{{email}} | {{phone}}</div>
            </div>
          </div>
          
          {{#if aboutMe}}
          <div class="section">
            <div class="section-title">Professional Summary</div>
            <p style="font-size: 14px;">{{aboutMe}}</p>
          </div>
          {{/if}}

          {{#if experience.length}}
          <div class="section">
            <div class="section-title">Work Experience</div>
            {{#each experience}}
            <div class="item">
              <div class="item-title">{{role}}</div>
              <div class="item-subtitle">{{company}} | {{duration}}</div>
              <div class="item-desc">{{{descriptionHtml}}}</div>
            </div>
            {{/each}}
          </div>
          {{/if}}

          {{#if education.length}}
          <div class="section">
            <div class="section-title">Education</div>
            {{#each education}}
            <div class="item">
              <div class="item-title">{{degree}}</div>
              <div class="item-subtitle">{{university}} | Class of {{year}}</div>
              {{#if cgpa}}<div class="item-desc">CGPA: {{cgpa}}</div>{{/if}}
            </div>
            {{/each}}
          </div>
          {{/if}}

          {{#if skills.length}}
          <div class="section">
            <div class="section-title">Skills</div>
            <div class="skills">
              {{#each skills}}
              <span class="skill-badge">{{this}}</span>
              {{/each}}
            </div>
          </div>
          {{/if}}
        </body>
        </html>
      `;
    }

    // 3. Render HTML using Handlebars
    const Handlebars = require('handlebars');
    const templateFn = Handlebars.compile(htmlTemplate);
    
    // Safely parse JSON fields
    let parsedExperience = experience;
    if (typeof experience === 'string') {
      try { parsedExperience = JSON.parse(experience); } catch(e) { parsedExperience = []; }
    }
    if (!Array.isArray(parsedExperience)) parsedExperience = [];

    let parsedEducation = education;
    if (typeof education === 'string') {
      try { parsedEducation = JSON.parse(education); } catch(e) { parsedEducation = []; }
    }
    if (!Array.isArray(parsedEducation)) parsedEducation = [];

    let parsedSkills = skills;
    if (typeof skills === 'string') {
      try { parsedSkills = JSON.parse(skills); } catch(e) { parsedSkills = []; }
    }
    if (!Array.isArray(parsedSkills)) parsedSkills = [];

    // Format experience descriptions from plain text bullet points to HTML if needed
    const formattedExperience = parsedExperience.map(exp => {
      let htmlDesc = exp.description;
      if (htmlDesc) {
        htmlDesc = htmlDesc.replace(/\n/g, '<br/>');
      }
      return { ...exp, descriptionHtml: htmlDesc };
    });

    const dataPayload = {
      fullName: personalInfo?.fullName || 'Your Name',
      email: personalInfo?.email || '',
      phone: personalInfo?.phone || '',
      aboutMe: personalInfo?.aboutMe || '',
      photoUrl: personalInfo?.photoUrl || null,
      experience: formattedExperience,
      education: parsedEducation,
      skills: parsedSkills
    };

    const htmlContent = templateFn(dataPayload);

    // 4. Render PDF with Puppeteer
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'] 
    });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
    await browser.close();

    // 5. Send PDF
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="cv-master.pdf"'
    });
    res.send(Buffer.from(pdfBuffer));
    
  } catch (error) {
    console.error('PDF Generation Error:', error);
    res.status(500).json({ message: 'Failed to generate PDF: ' + error.message });
  }
});

module.exports = router;
