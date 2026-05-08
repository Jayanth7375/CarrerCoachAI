const pool = require('../config/db');

exports.getAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch user progress from database
    const progressResult = await pool.query(
      'SELECT skill as name, progress FROM user_progress WHERE user_id = $1',
      [userId]
    );

    let skills = progressResult.rows;

    // If no data exists, insert some initial dummy data for the user so the chart isn't empty
    if (skills.length === 0) {
      await pool.query(
        'INSERT INTO user_progress (user_id, skill, progress) VALUES ($1, $2, $3), ($1, $4, $5)',
        [userId, "Python", 80, "SQL", 60]
      );
      skills = [
        { name: "Python", progress: 80 },
        { name: "SQL", progress: 60 }
      ];
    }

    res.json({
      skills: skills,
      careerMatch: [
        { career: "Data Analyst", score: 75 },
        { career: "Software Engineer", score: 90 }
      ]
    });
  } catch (err) {
    console.error("Error fetching analytics:", err);
    res.status(500).json({ error: "Failed to fetch analytics data" });
  }
};
