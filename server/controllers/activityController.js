const pool = require('../config/db');

exports.trackActivity = async (req, res) => {
  try {
    const userId = req.user.id;
    const { action, data } = req.body;

    if (!action) {
      return res.status(400).json({ error: "Action is required" });
    }

    await pool.query(
      `INSERT INTO user_activity (user_id, action, data) 
       VALUES ($1, $2, $3)`,
      [userId, action, typeof data === 'object' ? JSON.stringify(data) : data]
    );

    res.json({ success: true, message: "Activity logged successfully" });
  } catch (err) {
    console.error("Error in trackActivity:", err);
    res.status(500).json({ error: "Failed to log user activity" });
  }
};

exports.getActivity = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT * FROM user_activity WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error in getActivity:", err);
    res.status(500).json({ error: "Failed to fetch activities" });
  }
};
