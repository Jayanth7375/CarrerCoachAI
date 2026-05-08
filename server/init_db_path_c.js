const pool = require('./config/db');

async function initDBPathC() {
  try {
    console.log("Initializing database tables for Path C...");

    // 1. Alter Users Table to add Role if not exists
    await pool.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'student';
    `);

    // 2. User Activity Table (Personalization Engine)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_activity (
        id SERIAL PRIMARY KEY,
        user_id INT,
        action TEXT,
        data TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Mentorship Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS mentorship (
        id SERIAL PRIMARY KEY,
        mentor_id INT,
        student_id INT,
        message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("Path C database structures created successfully.");
  } catch (error) {
    console.error("Error creating Path C database:", error);
  } finally {
    process.exit(0);
  }
}

initDBPathC();
