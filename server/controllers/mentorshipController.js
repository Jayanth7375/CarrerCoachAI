const pool = require('../config/db');

// Toggle User Role for Demo Purposes
exports.toggleRole = async (req, res) => {
  try {
    const userId = req.user.id;
    const { role } = req.body; // 'student' or 'mentor'

    if (!['student', 'mentor'].includes(role)) {
      return res.status(400).json({ error: "Invalid role specified" });
    }

    await pool.query('UPDATE users SET role = $1 WHERE id = $2', [role, userId]);
    res.json({ success: true, role });
  } catch (err) {
    console.error("Error toggling role:", err);
    res.status(500).json({ error: "Failed to update user role" });
  }
};

// Get list of all students for Mentor Dashboard
exports.getStudents = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.name, u.email, COALESCE(r.xp, 0) as xp, COALESCE(r.level, 1) as level, COALESCE(r.streak, 1) as streak,
        (SELECT m.message FROM mentorship m WHERE m.student_id = u.id ORDER BY m.created_at DESC LIMIT 1) as last_message
      FROM users u
      LEFT JOIN user_rewards r ON r.user_id = u.id
      WHERE u.role = 'student' OR u.role IS NULL
      ORDER BY r.xp DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("Error in getStudents:", err);
    res.status(500).json({ error: "Failed to load students list" });
  }
};

// Post guidance message from Mentor
exports.postMessage = async (req, res) => {
  try {
    const mentorId = req.user.id;
    const { studentId, message } = req.body;

    if (!studentId || !message) {
      return res.status(400).json({ error: "Student ID and message content are required" });
    }

    const result = await pool.query(
      `INSERT INTO mentorship (mentor_id, student_id, message) 
       VALUES ($1, $2, $3) RETURNING *`,
      [mentorId, studentId, message]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error posting message:", err);
    res.status(500).json({ error: "Failed to send mentor review" });
  }
};

// Get guidance messages for student view
exports.getMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT m.*, u.name as mentor_name 
       FROM mentorship m
       JOIN users u ON u.id = m.mentor_id
       WHERE m.student_id = $1 
       ORDER BY m.created_at DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error in getMessages:", err);
    res.status(500).json({ error: "Failed to load mentor messages" });
  }
};
