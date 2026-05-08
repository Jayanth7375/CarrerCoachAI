const fs = require('fs');
const path = require('path');
const pool = require('./config/db');

async function initDB() {
  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'models', 'schema.sql'), 'utf8');
    console.log('Running schema...');
    await pool.query(schemaSql);
    console.log('Database initialized successfully!');
  } catch (err) {
    console.error('Error initializing database:', err);
  } finally {
    await pool.end();
  }
}

initDB();
