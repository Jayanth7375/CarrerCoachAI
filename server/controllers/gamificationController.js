const pool = require('../config/db');

// Helper to calculate Level from cumulative XP
// Level 1: 0 - 99 XP
// Level 2: 100 - 249 XP
// Level 3: 250 - 499 XP
// Level 4: 500 - 999 XP
// Level 5: 1000+ XP
const calculateLevel = (xp) => {
  if (xp >= 1000) return 5;
  if (xp >= 500) return 4;
  if (xp >= 250) return 3;
  if (xp >= 100) return 2;
  return 1;
};

// Auto-evaluate and assign badges based on XP or level
const getEarnedBadges = (xp, level) => {
  const badges = [];
  if (xp >= 10) badges.push({ id: "beginner", name: "First Steps", desc: "Earned your first 10 XP!", icon: "🌱" });
  if (xp >= 200) badges.push({ id: "focused", name: "Focused Scholar", desc: "Accumulated 200 XP!", icon: "📚" });
  if (level >= 3) badges.push({ id: "consistent", name: "Level Up Champion", desc: "Reached Level 3!", icon: "🚀" });
  if (level >= 5) badges.push({ id: "expert", name: "Industry Elite", desc: "Reached Level 5!", icon: "👑" });
  return JSON.stringify(badges);
};

exports.getRewards = async (req, res) => {
  try {
    const userId = req.user.id;

    // Ensure user has a reward record
    await pool.query(
      `INSERT INTO user_rewards (user_id, xp, level, streak, badges) 
       VALUES ($1, 0, 1, 1, '[]') 
       ON CONFLICT (user_id) DO NOTHING`,
      [userId]
    );

    const result = await pool.query('SELECT * FROM user_rewards WHERE user_id = $1', [userId]);
    const data = result.rows[0];

    // Parse badges
    const badges = typeof data.badges === 'string' ? JSON.parse(data.badges) : data.badges;

    res.json({
      xp: data.xp,
      level: data.level,
      streak: data.streak,
      badges: badges || []
    });
  } catch (err) {
    console.error("Error in getRewards:", err);
    res.status(500).json({ error: "Failed to fetch rewards details" });
  }
};

exports.addXP = async (req, res) => {
  try {
    const userId = req.user.id;
    const points = req.body.points || req.body.xp;

    if (!points || points <= 0) {
      return res.status(400).json({ error: "Invalid points value (must provide points or xp > 0)" });
    }

    // Ensure row exists
    await pool.query(
      `INSERT INTO user_rewards (user_id, xp, level, streak, badges) 
       VALUES ($1, 0, 1, 1, '[]') 
       ON CONFLICT (user_id) DO NOTHING`,
      [userId]
    );

    // Get current XP
    const currentResult = await pool.query('SELECT xp FROM user_rewards WHERE user_id = $1', [userId]);
    const newXp = (currentResult.rows[0]?.xp || 0) + points;
    const newLevel = calculateLevel(newXp);
    const badges = getEarnedBadges(newXp, newLevel);

    // Update with new totals
    await pool.query(
      `UPDATE user_rewards 
       SET xp = $1, level = $2, badges = $3
       WHERE user_id = $4`,
      [newXp, newLevel, badges, userId]
    );

    res.json({ 
      message: "XP successfully updated!", 
      xp: newXp, 
      level: newLevel,
      badges: JSON.parse(badges)
    });
  } catch (err) {
    console.error("Error in addXP:", err);
    res.status(500).json({ error: "Failed to update rewards points" });
  }
};
