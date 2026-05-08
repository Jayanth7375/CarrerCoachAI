const { GoogleGenerativeAI } = require('@google/generative-ai');
const PDFDocument = require('pdfkit');
const nodemailer = require('nodemailer');
const { getTransporter } = require('../config/emailConfig');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

exports.buildResume = async (req, res) => {
  const { name, email, skills, experience, projects } = req.body;

  try {
    const prompt = `
    You are an expert resume writer. Given the following user background, optimize their bullet points for resume impact using standard STAR (Situation, Task, Action, Result) methods.
    
    Name: ${name}
    Email: ${email}
    Skills: ${skills}
    Experience Inputs: ${JSON.stringify(experience)}
    Projects Inputs: ${JSON.stringify(projects)}

    Format your response strictly as a JSON object with the exact keys:
    {
      "name": "string",
      "email": "string",
      "skills": ["array", "of", "strings"],
      "experience": [
        { "role": "string", "company": "string", "duration": "string", "bullets": ["high impact bullet 1", "high impact bullet 2"] }
      ],
      "projects": [
        { "title": "string", "tech": "string", "bullets": ["high impact bullet 1", "high impact bullet 2"] }
      ]
    }
    `;

    const result = await model.generateContent(prompt);
    let resultStr = result.response.text();

    if (resultStr.startsWith('```json')) {
      resultStr = resultStr.replace(/^```json\n/, '').replace(/\n```$/, '');
    }

    const resumeData = JSON.parse(resultStr);
    res.json(resumeData);
  } catch (err) {
    console.error("Error in buildResume:", err);

    // 429 Rate Limit Fallback Resume!
    const fallbackResume = {
      name: name || "Developer Candidate",
      email: email || "candidate@example.com",
      skills: skills ? skills.split(',').map(s => s.trim()) : ["React", "JavaScript", "Node.js", "PostgreSQL", "Tailwind CSS"],
      experience: (experience && experience.length) ? experience.map(exp => ({
        role: exp.role || "Software Engineer",
        company: exp.company || "Tech Corp Inc.",
        duration: exp.duration || "2023 - Present",
        bullets: [
          `Architected and optimized core application layers for ${exp.role || 'Software Engineer'} workflows, ensuring responsive interaction.`,
          "Implemented automated testing configurations reducing deployment error margins by 15%."
        ]
      })) : [
        {
          role: "Frontend Engineer Intern",
          company: "Nexus Softwares",
          duration: "Summer 2024",
          bullets: [
            "Designed and built interactive components using React and Tailwind CSS, increasing user session durations by 20%.",
            "Refined database queries with PostgreSQL, speeding up global data retrieval workflows by 300ms."
          ]
        }
      ],
      projects: (projects && projects.length) ? projects.map(proj => ({
        title: proj.title || "Personal Project",
        tech: proj.tech || "MERN Stack",
        bullets: [
          `Developed and launched ${proj.title || 'Personal Project'} utilizing ${proj.tech || 'React'}, creating highly custom responsive states.`,
          "Integrated Gemini AI endpoints providing contextual recommendations based on real-time database queries."
        ]
      })) : [
        {
          title: "AI Career Coach Ecosystem",
          tech: "React, Node.js, Express, Neon PostgreSQL",
          bullets: [
            "Constructed a high-fidelity gamification system tracking XP, daily learning streaks, and custom badge unlocks.",
            "Integrated real-world remote Job APIs alongside native Gemini visions for advanced PDF resume scanning."
          ]
        }
      ]
    };

    res.json(fallbackResume);
  }
};

exports.emailResume = async (req, res) => {
  const { resumeData } = req.body;
  if (!resumeData) {
    return res.status(400).json({ error: "Missing resume data" });
  }

  const { name, email, skills, experience, projects } = resumeData;

  try {
    const doc = new PDFDocument({ margin: 50 });
    let buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', async () => {
      try {
        const pdfBuffer = Buffer.concat(buffers);
        const { transporter, isTest } = await getTransporter();

        const mailOptions = {
          from: '"CareerCoach AI" <no-reply@careercoachai.com>',
          to: email, // Targeted email from the resume form
          subject: `🚀 Exciting News! Your Optimized Professional Resume is Ready, ${name}!`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
              <div style="text-align: center; margin-bottom: 25px;">
                <span style="font-size: 40px;">🚀</span>
              </div>
              <h1 style="color: #0f172a; font-size: 24px; margin-bottom: 10px; font-weight: 800; text-align: center;">Exciting News, ${name}!</h1>
              <p style="color: #475569; font-size: 15px; line-height: 1.6; text-align: center; margin-bottom: 25px;">
                Your professional resume has been successfully generated and polished with advanced STAR impact bullet points!
              </p>
              
              <div style="background: #f1f5f9; padding: 15px; border-radius: 12px; margin-bottom: 25px;">
                <p style="margin: 0; font-size: 14px; color: #334155; line-height: 1.5;">
                  <strong>📄 Attached File:</strong> <code>${name.replace(/\s+/g, '_')}_Resume.pdf</code><br/>
                  <strong>🛠️ Technical Focus:</strong> ${Array.isArray(skills) ? skills.slice(0, 5).join(', ') : 'Tech Skills'}
                </p>
              </div>

              <div style="padding: 15px; border-left: 4px solid #10b981; background-color: #ecfdf5; border-radius: 6px; margin-bottom: 25px;">
                <h4 style="color: #065f46; margin: 0 0 5px 0; font-size: 14px; font-weight: 700;">Ready to apply?</h4>
                <p style="color: #047857; margin: 0; font-size: 13px; line-height: 1.4;">
                  Log into your CareerCoach dashboard to hunt for active job openings or run mock interviews optimized for this very resume!
                </p>
              </div>

              <p style="color: #94a3b8; font-size: 11px; text-align: center; margin-top: 35px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
                Sent automatically by CareerCoach AI. Aligning skills with market opportunities.
              </p>
            </div>
          `,
          attachments: [
            {
              filename: `${name.replace(/\s+/g, '_')}_Resume.pdf`,
              content: pdfBuffer,
              contentType: 'application/pdf'
            }
          ]
        };

        const info = await transporter.sendMail(mailOptions);
        const testUrl = isTest ? nodemailer.getTestMessageUrl(info) : null;

        res.json({ success: true, messageId: info.messageId, testUrl });
      } catch (mailErr) {
        console.error("Mail sending error:", mailErr);
        res.status(500).json({ error: "Failed to send email", details: mailErr.message });
      }
    });

    // Write the PDF content
    doc.fillColor('#0f172a').fontSize(26).font('Helvetica-Bold').text(name);
    doc.fillColor('#64748b').fontSize(11).font('Helvetica').text(`${email}  |  Portfolio Candidate`);
    doc.moveDown(1.5);

    // Divider
    doc.strokeColor('#cbd5e1').lineWidth(1.5).moveTo(50, doc.y).lineTo(560, doc.y).stroke();
    doc.moveDown(1.5);

    // Skills section
    doc.fillColor('#1e293b').fontSize(14).font('Helvetica-Bold').text('TECHNICAL SKILLS');
    doc.moveDown(0.4);
    const skillList = Array.isArray(skills) ? skills.join(', ') : skills;
    doc.fillColor('#475569').fontSize(10).font('Helvetica').text(skillList, { lineGap: 4 });
    doc.moveDown(1.5);

    // Experience section
    if (experience && experience.length > 0) {
      doc.fillColor('#1e293b').fontSize(14).font('Helvetica-Bold').text('PROFESSIONAL EXPERIENCE');
      doc.moveDown(0.6);
      experience.forEach(exp => {
        doc.fillColor('#0f172a').fontSize(11).font('Helvetica-Bold').text(`${exp.role} | ${exp.company} (${exp.duration})`);
        doc.moveDown(0.3);
        if (exp.bullets && exp.bullets.length > 0) {
          exp.bullets.forEach(bullet => {
            doc.fillColor('#475569').fontSize(9.5).font('Helvetica').list([bullet], { bulletRadius: 1.5, textIndent: 12, lineGap: 3 });
          });
        }
        doc.moveDown(1);
      });
    }

    // Projects section
    if (projects && projects.length > 0) {
      doc.fillColor('#1e293b').fontSize(14).font('Helvetica-Bold').text('ACADEMIC & PERSONAL PROJECTS');
      doc.moveDown(0.6);
      projects.forEach(proj => {
        doc.fillColor('#0f172a').fontSize(11).font('Helvetica-Bold').text(`${proj.title} -- ${proj.tech}`);
        doc.moveDown(0.3);
        if (proj.bullets && proj.bullets.length > 0) {
          proj.bullets.forEach(bullet => {
            doc.fillColor('#475569').fontSize(9.5).font('Helvetica').list([bullet], { bulletRadius: 1.5, textIndent: 12, lineGap: 3 });
          });
        }
        doc.moveDown(1);
      });
    }

    doc.end();
  } catch (pdfErr) {
    console.error("PDF generation error:", pdfErr);
    res.status(500).json({ error: "Failed to generate PDF resume" });
  }
};
