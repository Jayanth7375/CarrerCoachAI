const pool = require('./config/db');

async function initEnterpriseDB() {
  try {
    console.log("Initializing database tables for AI Hiring Match System, Learning Behavior Predictions, and Certificate Verification...");

    // 1. Create companies table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS companies (
        id SERIAL PRIMARY KEY,
        company_name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password TEXT NOT NULL
      );
    `);
    console.log("Table 'companies' created/verified.");

    // 2. Create job_posts table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS job_posts (
        id SERIAL PRIMARY KEY,
        company_id INT REFERENCES companies(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        required_skills TEXT NOT NULL,
        experience_level VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Table 'job_posts' created/verified.");

    // 3. Create job_matches table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS job_matches (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        job_id INT REFERENCES job_posts(id) ON DELETE CASCADE,
        match_score INT NOT NULL,
        ai_feedback TEXT,
        CONSTRAINT unique_user_job UNIQUE (user_id, job_id)
      );
    `);
    console.log("Table 'job_matches' created/verified.");

    // 4. Create learning_behavior table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS learning_behavior (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE UNIQUE,
        study_hours INT DEFAULT 0,
        completed_tasks INT DEFAULT 0,
        streak INT DEFAULT 1,
        challenge_scores JSONB DEFAULT '{}'::jsonb,
        behavior_prediction TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Table 'learning_behavior' created/verified.");

    // 5. Create certificates table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS certificates (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        issuer TEXT NOT NULL,
        file_url TEXT,
        extracted_skills TEXT,
        relevance_score INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Table 'certificates' created/verified.");

    console.log("Enterprise feature tables fully initialized successfully!");
  } catch (err) {
    console.error("Database migration error:", err);
  } finally {
    process.exit(0);
  }
}

initEnterpriseDB();
