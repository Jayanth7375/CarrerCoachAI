const { GoogleGenerativeAI } = require('@google/generative-ai');
const pool = require('../config/db');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

/**
 * Get all user's planner tasks and deadlines
 */
exports.getPlannerTasks = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch study plans
    const plansResult = await pool.query(
      "SELECT * FROM study_plans WHERE user_id = $1 ORDER BY start_date ASC, id ASC",
      [userId]
    );

    // Fetch deadlines
    const deadlinesResult = await pool.query(
      "SELECT * FROM deadlines WHERE user_id = $1 ORDER BY due_date ASC",
      [userId]
    );

    res.json({
      studyPlans: plansResult.rows,
      deadlines: deadlinesResult.rows
    });
  } catch (err) {
    console.error("Error in getPlannerTasks:", err);
    res.status(500).json({ error: "Failed to fetch study plans and deadlines" });
  }
};

/**
 * Complete a planner task
 */
exports.completePlannerTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { taskId, completed } = req.body;

    if (!taskId) {
      return res.status(400).json({ error: "taskId is required" });
    }

    const result = await pool.query(
      "UPDATE study_plans SET completed = $1 WHERE id = $2 AND user_id = $3 RETURNING *",
      [completed ?? true, taskId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ message: "Task completion status updated!", task: result.rows[0] });
  } catch (err) {
    console.error("Error in completePlannerTask:", err);
    res.status(500).json({ error: "Failed to update planner task" });
  }
};

/**
 * Create a new planner task or generate an AI 7-day schedule
 */
exports.createPlannerTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, start_date, end_date, isAI, topic, isDeadline, due_date } = req.body;

    // Case 1: Create a single Deadline
    if (isDeadline) {
      if (!title || !due_date) {
        return res.status(400).json({ error: "Title and due_date are required for a deadline" });
      }
      const deadlineRes = await pool.query(
        "INSERT INTO deadlines (user_id, title, due_date) VALUES ($1, $2, $3) RETURNING *",
        [userId, title, due_date]
      );
      return res.json({ message: "Deadline added successfully!", deadline: deadlineRes.rows[0] });
    }

    // Case 2: AI study schedule generation
    if (isAI) {
      if (!topic) {
        return res.status(400).json({ error: "Topic is required for generating an AI schedule" });
      }

      console.log(`Generating AI study plan for topic: "${topic}"...`);
      const prompt = `
        You are an elite expert study planner and technical coach.
        Create a comprehensive 7-day day-by-day learning schedule for a beginner/intermediate student learning the topic: "${topic}".
        Return ONLY a raw JSON array of objects representing each day. Do not wrap the JSON in standard markdown code fences, backticks, or write any introductory or concluding text. The output must be directly parseable by JSON.parse().
        
        JSON Schema:
        [
          {
            "day": 1,
            "title": "Short title describing the day's focus",
            "description": "Exhaustive details on what resources to study, what concepts to practice, and micro-exercises to complete on this day."
          },
          ...
        ]
      `;

      let parsedSchedule;
      try {
        const aiResponse = await model.generateContent(prompt);
        let text = aiResponse.response.text().trim();

        // Clean markdown code blocks if Gemini accidentally returned them
        if (text.startsWith("```")) {
          text = text.replace(/^```json\s*/, "").replace(/^```\s*/, "").replace(/\s*```$/, "");
        }

        parsedSchedule = JSON.parse(text);
      } catch (jsonErr) {
        console.warn("Gemini Study Planner failed or hit rate limits, using fallback schedule generator:", jsonErr.message);
        // Fallback static schedule if AI JSON parsing fails
        parsedSchedule = [
          { day: 1, title: `Introduction to ${topic}`, description: `Overview of core ${topic} concepts, ecosystem structures, and local sandbox environment setup.` },
          { day: 2, title: `Foundations of ${topic}`, description: `Deep dive into standard operations, architectural configurations, and building-block structures.` },
          { day: 3, title: `Working with Data in ${topic}`, description: `Data parsing models, validation schemas, active parameter handlers, and query states.` },
          { day: 4, title: `Practical Mock Projects`, description: `Synthesize days 1-3 learnings by assembling a small, robust local service.` },
          { day: 5, title: `Intermediate & Advanced Design Patterns`, description: `Error boundary captures, async promise pools, custom middlewares, and API route design.` },
          { day: 6, title: `Audit, Test Cases & Optimizations`, description: `Validate edge boundary data, mock unit tests, clean syntax refactors, and speed benchmarks.` },
          { day: 7, title: `Capstone Deployment & Project Handoff`, description: `Deploy codebase to staging, write documentation markdown logs, and chart next milestones.` }
        ];
      }

      // Bulk insert the 7-day schedule into study_plans starting from today
      const today = new Date();
      const insertedPlans = [];

      for (const dayPlan of parsedSchedule) {
        const startDate = new Date(today);
        startDate.setDate(today.getDate() + (dayPlan.day - 1));
        const endDate = new Date(startDate); // Same day task

        const planRes = await pool.query(
          `INSERT INTO study_plans (user_id, title, description, start_date, end_date) 
           VALUES ($1, $2, $3, $4, $5) RETURNING *`,
          [
            userId,
            `Day ${dayPlan.day}: ${dayPlan.title}`,
            dayPlan.description,
            startDate.toISOString().split('T')[0],
            endDate.toISOString().split('T')[0]
          ]
        );
        insertedPlans.push(planRes.rows[0]);
      }

      return res.json({
        message: `Successfully generated and scheduled a 7-day plan for "${topic}"!`,
        studyPlans: insertedPlans
      });
    }

    // Case 3: Manual Task Creation
    if (!title || !start_date || !end_date) {
      return res.status(400).json({ error: "Title, start_date, and end_date are required" });
    }

    const manualRes = await pool.query(
      `INSERT INTO study_plans (user_id, title, description, start_date, end_date) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [userId, title, description || '', start_date, end_date]
    );

    res.json({ message: "Planner task added successfully!", task: manualRes.rows[0] });
  } catch (err) {
    console.error("Error in createPlannerTask:", err);
    res.status(500).json({ error: "Failed to create planner item" });
  }
};
