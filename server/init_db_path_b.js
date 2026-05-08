const pool = require('./config/db');

async function initDBPathB() {
  try {
    console.log("Initializing database tables for Path B...");

    // 1. Interview History Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS interview_history (
        id SERIAL PRIMARY KEY,
        user_id INT,
        question TEXT,
        answer TEXT,
        feedback TEXT,
        score INT
      );
    `);

    // 2. GitHub Analysis Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS github_analysis (
        id SERIAL PRIMARY KEY,
        user_id INT,
        username VARCHAR(100),
        repos INT,
        languages TEXT,
        suggestions TEXT
      );
    `);

    // 3. User Rewards Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_rewards (
        id SERIAL PRIMARY KEY,
        user_id INT UNIQUE,
        xp INT DEFAULT 0,
        level INT DEFAULT 1,
        streak INT DEFAULT 1,
        badges TEXT DEFAULT '[]'
      );
    `);

    console.log("Path B tables created successfully.");
  } catch (error) {
    console.error("Error creating Path B tables:", error);
  } finally {
    process.exit(0);
  }
}

initDBPathB();
