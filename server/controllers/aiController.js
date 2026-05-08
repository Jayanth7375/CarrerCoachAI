const { GoogleGenerativeAI, SchemaType } = require('@google/generative-ai');
const pool = require('../config/db');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// Use gemini-flash-latest as it is actively supported and available
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

exports.recommend = async (req, res) => {
  try {
    const { skills, interests } = req.body;
    const userId = req.user.id;
    
    const prompt = `Based on the following skills: "${skills}" and interests: "${interests}", suggest 3 potential careers. 
    Format the response strictly as a JSON object with a single key "careers" containing an array of objects, where each object has:
    - "career_name": string
    - "match_score": number (percentage 0-100)
    - "description": string (short summary)
    - "required_skills": array of strings (skills they should learn)`;

    const result = await model.generateContent(prompt);
    let resultStr = result.response.text();
    
    // Clean up markdown block formatting if present
    if (resultStr.startsWith('```json')) {
      resultStr = resultStr.replace(/^```json\n/, '').replace(/\n```$/, '');
    }

    let recommendations;
    try {
      const parsed = JSON.parse(resultStr);
      recommendations = parsed.careers || parsed.recommendations || parsed;
    } catch (e) {
      console.error("Failed to parse Gemini response:", e);
      recommendations = { raw: resultStr };
    }

    res.json({ recommendations });
  } catch (err) {
    console.error('Error in recommend:', err);
    res.status(500).json({ error: 'Failed to generate recommendations' });
  }
};

exports.generateRoadmap = async (req, res) => {
  try {
    const { targetCareer, currentSkills } = req.body;
    const userId = req.user.id;

    const prompt = `Create a step-by-step learning roadmap for a user transitioning into the career of "${targetCareer}". 
    The user already knows: "${currentSkills}". 
    Format the response strictly as a JSON object with a single key "steps" containing an array of objects, where each object has:
    - "step_number": number
    - "title": string (e.g. "Week 1-2: Learn Python Basics")
    - "description": string
    - "difficulty": string (e.g. "Beginner", "Intermediate", "Advanced")
    - "hours_estimate": number (estimated study hours to complete this step, e.g. 12)
    - "courses": array of objects containing "title" (string, e.g. "Python for Everybody") and "link" (string, a valid YouTube search or Coursera search URL, e.g. "https://www.coursera.org/specializations/python")
    - "resources": array of strings (topics to cover)`;

    const result = await model.generateContent(prompt);
    let resultStr = result.response.text();
    
    if (resultStr.startsWith('```json')) {
      resultStr = resultStr.replace(/^```json\n/, '').replace(/\n```$/, '');
    }

    let roadmapSteps;
    try {
      const parsed = JSON.parse(resultStr);
      roadmapSteps = parsed.steps || parsed.roadmap || parsed;
    } catch(e) {
      roadmapSteps = resultStr;
    }

    // Save to database (don't crash if DB is sleeping)
    try {
      await pool.query(
        'INSERT INTO roadmap (user_id, steps) VALUES ($1, $2)',
        [userId, JSON.stringify(roadmapSteps)]
      );
    } catch (dbErr) {
      console.error('Failed to save roadmap to database:', dbErr);
    }

    res.json({ roadmap: roadmapSteps });
  } catch (err) {
    console.error('Error in generateRoadmap:', err);

    // Rate Limit Fallback Roadmap!
    if (err.status === 429 || err.message?.includes('Quota exceeded') || err.message?.includes('rate limit')) {
      const fallbackSteps = [
        {
          step_number: 1,
          title: "Foundational Skills Phase",
          description: "Get familiar with the base libraries and syntaxes for your target domain.",
          difficulty: "Beginner",
          hours_estimate: 12,
          courses: [
            { title: "HTML & CSS Crash Course", link: "https://www.youtube.com/results?search_query=html+css+crash+course" },
            { title: "Python for Beginners", link: "https://www.coursera.org/specializations/python" }
          ],
          resources: ["Syntax setup", "Control Flows", "Functional blocks"]
        },
        {
          step_number: 2,
          title: "Intermediate Concept Building",
          description: "Transition from simple syntax blocks to full application workflows.",
          difficulty: "Intermediate",
          hours_estimate: 24,
          courses: [
            { title: "Modern Web Architectures", link: "https://www.youtube.com/results?search_query=modern+web+development+architectures" }
          ],
          resources: ["Database indexing", "Middleware systems", "State syncing"]
        },
        {
          step_number: 3,
          title: "Capstone Production Setup",
          description: "Build, containerize, and deploy a responsive high-end portfolio project.",
          difficulty: "Advanced",
          hours_estimate: 36,
          courses: [
            { title: "Professional Deployment Workflows", link: "https://www.youtube.com/results?search_query=render+and+vercel+deployments" }
          ],
          resources: ["Vercel orchestration", "Postgres pool connection", "Vite production build"]
        }
      ];

      try {
        await pool.query(
          'INSERT INTO roadmap (user_id, steps) VALUES ($1, $2)',
          [userId, JSON.stringify(fallbackSteps)]
        );
      } catch (dbErr) {
        console.error('Failed to save fallback roadmap:', dbErr);
      }

      return res.json({ roadmap: fallbackSteps });
    }

    res.status(500).json({ error: 'Failed to generate roadmap' });
  }
};

exports.analyzeResume = async (req, res) => {
  try {
    const { resumeText, fileData, mimeType } = req.body;
    
    const prompt = `Analyze this resume and provide feedback on:
    1. Extracted Skills (all skills found)
    2. Matching Skills (skills highly relevant and valuable for a standard tech/software role)
    3. Missing critical skills for a standard tech role
    4. Suggested improvements
    Format the response strictly as a JSON object with keys: "extracted_skills" (array), "matching_skills" (array), "missing_skills" (array), "improvements" (array of strings).
    ${resumeText ? `\nResume Text: ${resumeText}` : ''}`;

    let requestPayload;

    if (fileData && mimeType) {
      // Use Gemini Multimodal capabilities to read the document natively
      requestPayload = [
        prompt,
        {
          inlineData: {
            data: fileData,
            mimeType: mimeType
          }
        }
      ];
    } else {
      requestPayload = prompt;
    }

    const result = await model.generateContent(requestPayload);
    let resultStr = result.response.text();
    
    if (resultStr.startsWith('```json')) {
      resultStr = resultStr.replace(/^```json\n/, '').replace(/\n```$/, '');
    }

    const analysis = JSON.parse(resultStr);

    res.json({ analysis });
  } catch (err) {
    console.error('Error in analyzeResume:', err);
    res.status(500).json({ error: 'Failed to analyze resume' });
  }
};

exports.chat = async (req, res) => {
  try {
    const { message, userProfile, language } = req.body;
    const userId = req.user.id;

    const languageInstruction = language && language !== 'en' && language !== 'English' 
      ? `\n\nCRITICAL LANGUAGE INSTRUCTION: You MUST write your entire response in the language: "${language}". Do not use English for the primary text descriptions or suggestions. However, keep key technical tags or code-snippet syntax names in English.` 
      : '';

    const prompt = `
    You are an expert AI career coach.
    User Profile Context: ${JSON.stringify(userProfile)}
    User Message: ${message}
    ${languageInstruction}
    
    CRITICAL INSTRUCTION: You MUST structure your response heavily using Markdown. 
    - NEVER reply with just plain paragraphs of text.
    - ALWAYS use **bold text** to emphasize key terms.
    - ALWAYS use bullet points or numbered lists for steps.
    - ALWAYS use Markdown Tables when comparing options, skills, or timelines.
    - Break your response into clear sections with headers (###).
    Give highly actionable career advice in a conversational but highly structured format.
    `;

    const result = await model.generateContent(prompt);
    const replyText = result.response.text();

    // Save to database
    try {
      await pool.query(
        'INSERT INTO chat_history (user_id, message, reply) VALUES ($1, $2, $3)',
        [userId, message, replyText]
      );
    } catch (dbErr) {
      console.error('Failed to save chat to database:', dbErr);
    }

    res.json({ reply: replyText });
  } catch (err) {
    console.error('Error in chat:', err);
    res.status(500).json({ error: 'Failed to process chat' });
  }
};
