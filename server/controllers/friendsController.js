const pool = require('../config/db');
const { getTransporter } = require('../config/emailConfig');

/**
 * Send a friend request by email or user name
 */
exports.sendFriendRequest = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { emailOrName } = req.body;

    if (!emailOrName) {
      return res.status(400).json({ error: "Email or username is required" });
    }

    const inputClean = emailOrName.trim();

    // Fetch sender details first to validate self-add
    const senderRes = await pool.query("SELECT name, email FROM users WHERE id = $1", [senderId]);
    const sender = senderRes.rowCount > 0 ? senderRes.rows[0] : null;
    const senderName = sender ? sender.name : "A peer student";
    const senderEmail = sender ? sender.email : "";

    // 1. Safety Block: Ensure you cannot add yourself
    if (
      inputClean.toLowerCase() === senderEmail.toLowerCase() ||
      inputClean.toLowerCase() === senderName.toLowerCase()
    ) {
      return res.status(400).json({ error: "You cannot add yourself as a friend!" });
    }

    // Find recipient user
    const userResult = await pool.query(
      `SELECT id, name, email FROM users 
       WHERE (email ILIKE $1 OR name ILIKE $1) AND id != $2`,
      [inputClean, senderId]
    );

    if (userResult.rowCount === 0) {
      // 2. Proactive Outbound Invitation: If the input has '@', send an invitation to join!
      if (inputClean.includes("@")) {
        try {
          const { transporter } = await getTransporter();
          const mailOptions = {
            from: '"CareerCoach AI" <no-reply@careercoachai.com>',
            to: inputClean,
            subject: `🤝 ${senderName} invited you to join CareerCoach AI!`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                <div style="text-align: center; margin-bottom: 25px;">
                  <span style="font-size: 40px;">🤝</span>
                </div>
                <h1 style="color: #0f172a; font-size: 22px; margin-bottom: 10px; font-weight: 800; text-align: center;">You've Been Invited!</h1>
                <p style="color: #475569; font-size: 15px; line-height: 1.6; text-align: center; margin-bottom: 25px;">
                  Hi there!<br/>
                  Your friend <strong>${senderName}</strong> has invited you to join <strong>CareerCoach AI</strong>!
                </p>
                
                <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin-bottom: 25px; text-align: center; border: 1px solid #e2e8f0;">
                  <p style="margin: 0; font-size: 14px; color: #334155; line-height: 1.5;">
                    CareerCoach AI is an advanced learning ecosystem tracking daily streaks, smart study planners, discussion feeds, and live gamified coding arenas. Sign up today to start studying together!
                  </p>
                </div>

                <div style="text-align: center; margin-bottom: 25px;">
                  <a href="http://localhost:5175/" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.2);">
                    Sign Up & Join ${senderName}
                  </a>
                </div>

                <p style="color: #94a3b8; font-size: 11px; text-align: center; margin-top: 35px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
                  Sent automatically by CareerCoach AI.
                </p>
              </div>
            `
          };

          await transporter.sendMail(mailOptions);
          console.log(`Sent automatic registration invite email to unregistered address: ${inputClean}`);
          return res.json({ message: `We sent a Gmail invitation to ${inputClean} to sign up and study with you!` });
        } catch (mailErr) {
          console.error("Outbound registration invite email failed to send:", mailErr.message);
          return res.status(500).json({ error: "Failed to dispatch invitation email to unregistered address" });
        }
      }

      return res.status(404).json({ error: "No registered student matching that username was found." });
    }

    const receiverId = userResult.rows[0].id;
    const receiverName = userResult.rows[0].name;
    const receiverEmail = userResult.rows[0].email;

    // Check if friendship or request already exists
    const checkFriendship = await pool.query(
      `SELECT * FROM friends 
       WHERE (sender_id = $1 AND receiver_id = $2) 
          OR (sender_id = $2 AND receiver_id = $1)`,
      [senderId, receiverId]
    );

    if (checkFriendship.rowCount > 0) {
      const status = checkFriendship.rows[0].status;
      if (status === 'accepted') {
        return res.status(400).json({ error: "You are already friends with this user" });
      } else {
        return res.status(400).json({ error: "A friend request is already pending between you two" });
      }
    }

    // Insert pending request
    await pool.query(
      "INSERT INTO friends (sender_id, receiver_id, status) VALUES ($1, $2, 'pending')",
      [senderId, receiverId]
    );

    // DISPATCH AUTOMATIC EMAIL INVITATION VIA EMAIL SERVICE (GMAIL OR TEMPORARY INBOX)
    try {
      const { transporter } = await getTransporter();
      const mailOptions = {
        from: '"CareerCoach AI" <no-reply@careercoachai.com>',
        to: receiverEmail,
        subject: `🤝 New Friend Request on CareerCoach AI from ${senderName}!`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
            <div style="text-align: center; margin-bottom: 25px;">
              <span style="font-size: 40px;">🤝</span>
            </div>
            <h1 style="color: #0f172a; font-size: 22px; margin-bottom: 10px; font-weight: 800; text-align: center;">New Friend Invitation!</h1>
            <p style="color: #475569; font-size: 15px; line-height: 1.6; text-align: center; margin-bottom: 25px;">
              Hi <strong>${receiverName}</strong>,<br/>
              <strong>${senderName}</strong> has sent you a friend request on <strong>CareerCoach AI</strong>!
            </p>
            
            <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin-bottom: 25px; text-align: center; border: 1px solid #e2e8f0;">
              <p style="margin: 0; font-size: 14px; color: #334155; line-height: 1.5;">
                Join forces with <strong>${senderName}</strong> to build study plans, track mutual deadlines, send coding duels, and rank together on the global student leaderboards!
              </p>
            </div>

            <div style="text-align: center; margin-bottom: 25px;">
              <a href="http://localhost:5175/friends" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.2);">
                Accept Friend Invitation
              </a>
            </div>

            <p style="color: #94a3b8; font-size: 11px; text-align: center; margin-top: 35px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
              Sent automatically by CareerCoach AI Social Learning System.
            </p>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
      console.log(`Automatic invitation email sent successfully to ${receiverEmail}`);
    } catch (mailErr) {
      console.warn("Nodemailer auto-invitation failed to deliver:", mailErr.message);
    }

    res.json({ message: `Friend request sent to ${receiverName}!` });
  } catch (err) {
    console.error("Error in sendFriendRequest:", err);
    res.status(500).json({ error: "Failed to send friend request" });
  }
};

/**
 * Accept or reject an inbound friend request
 */
exports.acceptFriendRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { requestId, action } = req.body; // action: 'accept' or 'reject'

    if (!requestId || !action) {
      return res.status(400).json({ error: "requestId and action are required" });
    }

    if (action === 'accept') {
      const result = await pool.query(
        `UPDATE friends SET status = 'accepted' 
         WHERE id = $1 AND receiver_id = $2 RETURNING *`,
        [requestId, userId]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ error: "Pending friend request not found" });
      }

      return res.json({ message: "Friend request accepted!", friendship: result.rows[0] });
    } else if (action === 'reject') {
      const result = await pool.query(
        "DELETE FROM friends WHERE id = $1 AND receiver_id = $2 RETURNING *",
        [requestId, userId]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ error: "Pending friend request not found" });
      }

      return res.json({ message: "Friend request declined successfully." });
    } else {
      return res.status(400).json({ error: "Invalid action. Use 'accept' or 'reject'" });
    }
  } catch (err) {
    console.error("Error in acceptFriendRequest:", err);
    res.status(500).json({ error: "Failed to process friend request" });
  }
};

/**
 * Fetch list of friends (with XP rankings) and pending requests
 */
exports.getFriendsList = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Fetch Inbound Pending Requests
    const inboundPending = await pool.query(
      `SELECT f.id as request_id, f.created_at, u.name, u.email
       FROM friends f
       JOIN users u ON f.sender_id = u.id
       WHERE f.receiver_id = $1 AND f.status = 'pending'`,
      [userId]
    );

    // 2. Fetch Outbound Pending Requests
    const outboundPending = await pool.query(
      `SELECT f.id as request_id, f.created_at, u.name, u.email
       FROM friends f
       JOIN users u ON f.receiver_id = u.id
       WHERE f.sender_id = $1 AND f.status = 'pending'`,
      [userId]
    );

    // 3. Fetch Approved Friends with gamification ranks (Level/XP join)
    const approvedFriends = await pool.query(
      `SELECT f.id as friendship_id, u.id as user_id, u.name, u.email,
              COALESCE(ur.xp, 0) as xp, COALESCE(ur.level, 1) as level, COALESCE(ur.badges, '[]') as badges
       FROM friends f
       JOIN users u ON (f.sender_id = u.id AND f.receiver_id = $1)
                    OR (f.receiver_id = u.id AND f.sender_id = $1)
       LEFT JOIN user_rewards ur ON u.id = ur.user_id
       WHERE f.status = 'accepted' AND u.id != $1
       ORDER BY ur.xp DESC`,
      [userId]
    );

    res.json({
      inboundPending: inboundPending.rows,
      outboundPending: outboundPending.rows,
      friends: approvedFriends.rows
    });
  } catch (err) {
    console.error("Error in getFriendsList:", err);
    res.status(500).json({ error: "Failed to fetch friends list" });
  }
};

/**
 * Create a study challenge for a friend
 */
exports.createChallenge = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId, title } = req.body;

    if (!receiverId || !title) {
      return res.status(400).json({ error: "receiverId and challenge title are required" });
    }

    // Verify friendship exists and is accepted
    const friendshipCheck = await pool.query(
      `SELECT * FROM friends 
       WHERE ((sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1))
         AND status = 'accepted'`,
      [senderId, receiverId]
    );

    if (friendshipCheck.rowCount === 0) {
      return res.status(403).json({ error: "You can only send challenges to accepted friends" });
    }

    const result = await pool.query(
      `INSERT INTO challenges (sender_id, receiver_id, title, completed) 
       VALUES ($1, $2, $3, false) RETURNING *`,
      [senderId, receiverId, title]
    );

    res.json({ message: "Challenge sent to your friend!", challenge: result.rows[0] });
  } catch (err) {
    console.error("Error in createChallenge:", err);
    res.status(500).json({ error: "Failed to send study challenge" });
  }
};

/**
 * Get active challenges involving the user
 */
exports.getChallenges = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch challenges received by the user
    const receivedChallenges = await pool.query(
      `SELECT c.*, u.name as challenger_name
       FROM challenges c
       JOIN users u ON c.sender_id = u.id
       WHERE c.receiver_id = $1
       ORDER BY c.completed ASC, c.id DESC`,
      [userId]
    );

    // Fetch challenges sent by the user
    const sentChallenges = await pool.query(
      `SELECT c.*, u.name as friend_name
       FROM challenges c
       JOIN users u ON c.receiver_id = u.id
       WHERE c.sender_id = $1
       ORDER BY c.completed ASC, c.id DESC`,
      [userId]
    );

    res.json({
      received: receivedChallenges.rows,
      sent: sentChallenges.rows
    });
  } catch (err) {
    console.error("Error in getChallenges:", err);
    res.status(500).json({ error: "Failed to load active challenges" });
  }
};

/**
 * Complete a challenge
 */
exports.completeChallenge = async (req, res) => {
  try {
    const userId = req.user.id;
    const { challengeId } = req.body;

    if (!challengeId) {
      return res.status(400).json({ error: "challengeId is required" });
    }

    const result = await pool.query(
      `UPDATE challenges SET completed = true 
       WHERE id = $1 AND receiver_id = $2 RETURNING *`,
      [challengeId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Challenge not found or you are not authorized to complete it" });
    }

    res.json({ message: "Duel completed successfully!", challenge: result.rows[0] });
  } catch (err) {
    console.error("Error in completeChallenge:", err);
    res.status(500).json({ error: "Failed to complete challenge" });
  }
};
