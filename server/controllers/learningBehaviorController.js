const { GoogleGenerativeAI } = require('@google/generative-ai');
const pool = require('../config/db');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

// Calculate and fetch predictions
exports.getPrediction = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch the cached prediction first
    const cachedRes = await pool.query(
      'SELECT * FROM learning_behavior WHERE user_id = $1',
      [userId]
    );

    if (cachedRes.rows.length > 0) {
      const data = cachedRes.rows[0];
      return res.json({
        study_hours: data.study_hours,
        completed_tasks: data.completed_tasks,
        streak: data.streak,
        challenge_scores: data.challenge_scores,
        prediction: JSON.parse(data.behavior_prediction)
      });
    }

    // If no cache, trigger a prediction immediately
    return this.generatePrediction(req, res);
  } catch (err) {
    console.error("Error in getPrediction:", err);
    res.status(500).json({ error: "Failed to load learning behavior metrics" });
  }
};

// Generate prediction via Gemini using live stats
exports.generatePrediction = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Fetch Completed Planner Tasks
    const tasksRes = await pool.query(
      `SELECT 
        COUNT(*) as total, 
        COUNT(CASE WHEN completed = true THEN 1 END) as completed 
       FROM study_plans WHERE user_id = $1`,
      [userId]
    );
    const totalTasks = parseInt(tasksRes.rows[0]?.total || 0);
    const completedTasks = parseInt(tasksRes.rows[0]?.completed || 0);

    // 2. Fetch User Streak and XP from rewards
    const rewardsRes = await pool.query(
      'SELECT streak, xp, level FROM user_rewards WHERE user_id = $1',
      [userId]
    );
    const streak = rewardsRes.rows[0]?.streak || 1;
    const xp = rewardsRes.rows[0]?.xp || 0;

    // 3. Fetch Challenge Submissions
    const submissionsRes = await pool.query(
      `SELECT score, language FROM submissions WHERE user_id = $1 ORDER BY submitted_at DESC LIMIT 5`,
      [userId]
    );
    const challengeScores = submissionsRes.rows.map(sub => ({
      score: sub.score,
      language: sub.language
    }));

    // Calculate dynamic features
    // Total hours is approximated as completed tasks * 2.5 hours + (xp / 15)
    const studyHours = Math.round((completedTasks * 2.5) + (xp / 15)) || 2; // Default 2 hours if new

    // Construct Gemini prompt
    const prompt = `
      Analyze this student's real-time coding and learning activity to predict their learning style, dropout risk, and output customized career suggestions.

      Study Profile Stats:
      - Approximate Dedicated Study Hours: ${studyHours} hours
      - Total Learning Tasks in Planner: ${totalTasks}
      - Completed Learning Tasks: ${completedTasks} (Completion Rate: ${totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%)
      - Active Daily Study Streak: ${streak} days
      - Current Gamification Level: ${rewardsRes.rows[0]?.level || 1}
      - Core XP Gained: ${xp} points
      - Coding Challenge Scores (last 5): ${JSON.stringify(challengeScores)}

      Evaluate & Predict:
      1. Dropout Risk (Low, Medium, High) + specific behavioral risk rationale.
      2. Learning Speed (Rapid, Standard, Methodical).
      3. Best Learning Style (e.g. "Visual + Project-Based", "Practical Sandbox", "Theory + Sandbox Practice").
      4. Weak skill areas based on their profile.
      5. Consistency Level (Excellent, Moderate, Needs Work).
      6. Suggestions to improve consistency and sustain engagement.

      Format response strictly as a JSON object with:
      {
        "dropout_risk": "Low" | "Medium" | "High",
        "dropout_reason": "Specific reasons behind risk determination",
        "learning_speed": "Rapid" | "Standard" | "Methodical",
        "best_learning_style": "Visual, auditory, tactile details...",
        "weak_areas": ["array", "of", "suspected", "weak", "skills"],
        "consistency_level": "Excellent" | "Moderate" | "Needs Work",
        "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"]
      }
    `;

    let aiPrediction;
    try {
      const result = await model.generateContent(prompt);
      let text = result.response.text().trim();

      if (text.startsWith("```json")) {
        text = text.replace(/^```json\s*/, "").replace(/^```\s*/, "").replace(/\s*```$/, "");
      }

      aiPrediction = JSON.parse(text);
    } catch (apiErr) {
      console.warn("Gemini learning predictor rate limited or failed, using algorithmic backup:", apiErr.message);
      
      // Fallback prediction
      let dropoutRisk = "Medium";
      if (streak > 3 && completedTasks > 2) dropoutRisk = "Low";
      if (completedTasks === 0 && streak <= 1) dropoutRisk = "High";

      aiPrediction = {
        dropout_risk: dropoutRisk,
        dropout_reason: completedTasks === 0 ? "Initial lack of active study planner submissions." : "Incomplete planner tasks relative to goals.",
        learning_speed: completedTasks > 5 ? "Rapid" : "Standard",
        best_learning_style: "Visual & Practice-based Sandbox Lab",
        weak_areas: ["Advanced Algorithms", "System Integrity"],
        consistency_level: streak > 3 ? "Excellent" : "Needs Work",
        suggestions: [
          "Complete at least one daily coding contest to sustain learning momentum.",
          "Add daily study blocks in your smart planner.",
          "Participate in community groups to ask technical questions."
        ]
      };
    }

    // Save or update in database
    await pool.query(
      `INSERT INTO learning_behavior (user_id, study_hours, completed_tasks, streak, challenge_scores, behavior_prediction)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id) 
       DO UPDATE SET 
         study_hours = EXCLUDED.study_hours,
         completed_tasks = EXCLUDED.completed_tasks,
         streak = EXCLUDED.streak,
         challenge_scores = EXCLUDED.challenge_scores,
         behavior_prediction = EXCLUDED.behavior_prediction,
         updated_at = CURRENT_TIMESTAMP`,
      [userId, studyHours, completedTasks, streak, JSON.stringify(challengeScores), JSON.stringify(aiPrediction)]
    );

    res.json({
      study_hours: studyHours,
      completed_tasks: completedTasks,
      streak: streak,
      challenge_scores: challengeScores,
      prediction: aiPrediction
    });

  } catch (err) {
    console.error("Error in generatePrediction:", err);
    res.status(500).json({ error: "Failed to generate learning behavior prediction" });
  }
};
