const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL || 
  `postgresql://${process.env.DB_USER || 'postgres'}:${process.env.DB_PASSWORD || 'postgres'}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME || 'shrinkmetrics'}`;

console.log(`Connecting to database: ${process.env.DATABASE_URL ? 'via DATABASE_URL' : connectionString.replace(/:[^:@/]+@/, ':****@')}`);

const pool = new Pool({
  connectionString,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

// Initialize database schema
const initDb = async () => {
  try {
    const schemaPath = path.join(__dirname, '../schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    // First, let's verify if the database is accessible by doing a simple query
    await pool.query('SELECT 1');
    console.log('Database connection successful. Initializing schemas...');
    
    // Run schema queries
    await pool.query(schemaSql);
    console.log('PostgreSQL tables initialized successfully.');
  } catch (err) {
    console.error('Error initializing database:');
    console.error(err.message);
    console.error('Please ensure that the database exists and that your credentials are correct.');
    console.error('If you need to create the database, run: CREATE DATABASE shrinkmetrics;');
  }
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  initDb
};
