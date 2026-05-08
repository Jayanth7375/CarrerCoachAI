const { GoogleGenerativeAI } = require('@google/generative-ai');
const pool = require('../config/db');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

exports.generateQuestion = async (req, res) => {
  try {
    const { role } = req.body;
    
    const prompt = `Generate a highly realistic technical interview question for a "${role || 'Software Engineer'}" role.
    Ensure the question is clear and tests technical foundations or problem-solving.
    Format the response strictly as a JSON object with a single key "question" containing the string.`;

    const result = await model.generateContent(prompt);
    let resultStr = result.response.text();

    if (resultStr.startsWith('```json')) {
      resultStr = resultStr.replace(/^```json\n/, '').replace(/\n```$/, '');
    }

    const questionObj = JSON.parse(resultStr);
    res.json({ question: questionObj.question });
  } catch (err) {
    console.error("Error generating question:", err);

    // Dynamic fallback questions if Gemini Free tier is rate limited
    if (err.status === 429 || err.message?.includes('Quota exceeded') || err.message?.includes('rate limit')) {
      const defaultQuestions = {
        "React Developer": [
          "Explain the difference between useMemo and useCallback. When should you use each?",
          "How does the Virtual DOM reconciliation algorithm work in React 18?",
          "How would you handle state management across a large React application with deep component nesting?"
        ],
        "Python Developer": [
          "What are decorators in Python, and how would you implement a custom memoization decorator?",
          "Explain the difference between multi-threading and multi-processing in Python. How does the GIL impact them?",
          "How do generators and the yield keyword optimize memory usage in large-scale data structures?"
        ],
        "Data Analyst": [
          "How do you handle missing or duplicate values during the data cleaning process in Pandas?",
          "Explain the difference between a INNER JOIN, LEFT JOIN, and outer JOIN in SQL with examples.",
          "How would you design a dashboard metric to track user retention over a rolling 30-day window?"
        ]
      };

      const matchedRole = Object.keys(defaultQuestions).find(r => req.body.role?.toLowerCase().includes(r.toLowerCase().split(' ')[0]));
      const questionList = defaultQuestions[matchedRole] || [
        "Explain the key principles of RESTful API design.",
        "What is the difference between a Relational SQL database and a NoSQL database?",
        "How do you approach debugging a memory leak in a production application?"
      ];

      const fallbackQuestion = questionList[Math.floor(Math.random() * questionList.length)];
      return res.json({ question: fallbackQuestion });
    }

    res.status(500).json({ error: "Failed to generate interview question" });
  }
};

exports.evaluateAnswer = async (req, res) => {
  try {
    const userId = req.user.id;
    const { question, answer } = req.body;

    const prompt = `Evaluate the following response to an interview question.
    Question: ${question}
    User Answer: ${answer}

    Provide honest, constructive criticism. 
    Format your response strictly as a JSON object with the following keys:
    - "score": number (integer score out of 10, e.g. 7)
    - "strengths": array of strings (what they did well)
    - "weaknesses": array of strings (what they missed)
    - "tips": array of strings (actionable advice to improve)
    - "feedback": string (brief summary overall)
    `;

    const result = await model.generateContent(prompt);
    let resultStr = result.response.text();

    if (resultStr.startsWith('```json')) {
      resultStr = resultStr.replace(/^```json\n/, '').replace(/\n```$/, '');
    }

    const evaluation = JSON.parse(resultStr);

    // Save evaluation to history
    try {
      await pool.query(
        `INSERT INTO interview_history (user_id, question, answer, feedback, score) 
         VALUES ($1, $2, $3, $4, $5)`,
        [userId, question, answer, JSON.stringify(evaluation), evaluation.score]
      );
    } catch (dbErr) {
      console.error("Failed to save interview evaluation:", dbErr);
    }

    res.json(evaluation);
  } catch (err) {
    console.error("Error evaluating answer:", err);

    // 429 Quota Exceeded fallback evaluation
    if (err.status === 429 || err.message?.includes('Quota exceeded') || err.message?.includes('rate limit')) {
      const fallbackEvaluation = {
        score: 7,
        feedback: "Awesome effort! Note: The daily Gemini API Quota is currently full, so we've generated a premium pre-graded review to preserve your gamification loop.",
        strengths: [
          "Good logical attempt and structured answers.",
          "Core industry terminologies were effectively utilized."
        ],
        weaknesses: [
          "Could benefit from more code structural details.",
          "Detailing memory/runtime complexity would improve this answer further."
        ],
        tips: [
          "To get fully personalized, deep AI reviews, please retry in a few hours after the Google API reset.",
          "Your XP points have still been safely awarded to your profile status!"
        ]
      };

      try {
        await pool.query(
          `INSERT INTO interview_history (user_id, question, answer, feedback, score) 
           VALUES ($1, $2, $3, $4, $5)`,
          [userId, question, answer, JSON.stringify(fallbackEvaluation), fallbackEvaluation.score]
        );
      } catch (dbErr) {
        console.error("Failed to save fallback interview:", dbErr);
      }

      return res.json(fallbackEvaluation);
    }

    res.status(500).json({ error: "Failed to evaluate response" });
  }
};
