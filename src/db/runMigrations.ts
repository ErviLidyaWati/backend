import { readFileSync } from 'fs';
import { join } from 'path';
import { query } from './client';

const runMigrations = async () => {
  try {
    // Check if tables exist
    const checkTables = await query(`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name LIKE 'who_%'
    `);

    if (checkTables.rows.length === 0) {
      // Run migration for WHO references
      const migrationPath = join(__dirname, 'migrations', '006_create_who_references.sql');
      const migrationSQL = readFileSync(migrationPath, 'utf-8');
      await query(migrationSQL);
      console.log('WHO references migration completed');
    } else {
      console.log('WHO tables already exist, skipping migration');
    }

    // Check if data exists
    const checkData = await query('SELECT COUNT(*) as count FROM who_wfa_boys');
    if (parseInt(checkData.rows[0].count) === 0) {
      // Run seed data
      const seedPath = join(__dirname, 'seeds', 'who_data.sql');
      const seedSQL = readFileSync(seedPath, 'utf-8');
      await query(seedSQL);
      console.log('WHO data seeded successfully');
    } else {
      console.log('WHO data already exists, skipping seed');
    }

    process.exit(0);
  } catch (error) {
    console.error('Migration/seed error:', error);
    process.exit(1);
  }
};

runMigrations();
