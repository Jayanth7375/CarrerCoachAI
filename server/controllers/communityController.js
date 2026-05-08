const pool = require('../config/db');

/**
 * Get all available skill forums
 */
exports.getSkillGroups = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM skill_groups ORDER BY name ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("Error in getSkillGroups:", err);
    res.status(500).json({ error: "Failed to fetch skill groups" });
  }
};

/**
 * Create a new community forum post
 */
exports.createPost = async (req, res) => {
  try {
    const userId = req.user.id;
    const { content, skill_group_id } = req.body;

    if (!content) {
      return res.status(400).json({ error: "Post content cannot be empty" });
    }

    const result = await pool.query(
      `INSERT INTO community_posts (user_id, skill_group_id, content) 
       VALUES ($1, $2, $3) RETURNING *`,
      [userId, skill_group_id || null, content]
    );

    // Fetch complete post with user name and group name for instant UI append
    const postQuery = await pool.query(
      `SELECT cp.*, u.name as user_name, sg.name as group_name, 0 as comment_count
       FROM community_posts cp
       JOIN users u ON cp.user_id = u.id
       LEFT JOIN skill_groups sg ON cp.skill_group_id = sg.id
       WHERE cp.id = $1`,
      [result.rows[0].id]
    );

    res.json({ message: "Post shared successfully!", post: postQuery.rows[0] });
  } catch (err) {
    console.error("Error in createPost:", err);
    res.status(500).json({ error: "Failed to share post" });
  }
};

/**
 * Get forum posts with filters
 */
exports.getPosts = async (req, res) => {
  try {
    const { skill_group_id } = req.query;

    let queryText = `
      SELECT cp.*, u.name as user_name, sg.name as group_name,
             (SELECT COUNT(*) FROM comments WHERE post_id = cp.id) as comment_count
      FROM community_posts cp
      JOIN users u ON cp.user_id = u.id
      LEFT JOIN skill_groups sg ON cp.skill_group_id = sg.id
    `;
    let params = [];

    if (skill_group_id) {
      queryText += " WHERE cp.skill_group_id = $1";
      params.push(skill_group_id);
    }

    queryText += " ORDER BY cp.created_at DESC";

    const result = await pool.query(queryText, params);
    res.json(result.rows);
  } catch (err) {
    console.error("Error in getPosts:", err);
    res.status(500).json({ error: "Failed to load posts" });
  }
};

/**
 * Create a comment/reply on a post
 */
exports.createComment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { post_id, comment } = req.body;

    if (!post_id || !comment) {
      return res.status(400).json({ error: "post_id and comment are required" });
    }

    const result = await pool.query(
      "INSERT INTO comments (post_id, user_id, comment) VALUES ($1, $2, $3) RETURNING *",
      [post_id, userId, comment]
    );

    // Fetch complete comment with username
    const commentQuery = await pool.query(
      `SELECT c.*, u.name as user_name
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.id = $1`,
      [result.rows[0].id]
    );

    res.json({ message: "Reply posted successfully!", comment: commentQuery.rows[0] });
  } catch (err) {
    console.error("Error in createComment:", err);
    res.status(500).json({ error: "Failed to submit comment" });
  }
};

/**
 * Get replies/comments for a specific post
 */
exports.getComments = async (req, res) => {
  try {
    const { post_id } = req.query;

    if (!post_id) {
      return res.status(400).json({ error: "post_id is required" });
    }

    const result = await pool.query(
      `SELECT c.*, u.name as user_name
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.post_id = $1
       ORDER BY c.created_at ASC`,
      [post_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error in getComments:", err);
    res.status(500).json({ error: "Failed to fetch comments" });
  }
};
