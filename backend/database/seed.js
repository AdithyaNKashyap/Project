import pool from "../config/db.js";
import bcrypt from "bcrypt";

async function seed() {
  try {
    console.log("🌱 Seeding database...");

    // Create schema (in case DB or tables missing)
    const schema = await (await import('fs')).promises.readFile(new URL('./schema.sql', import.meta.url), 'utf-8');
    // Run schema with connection (note: schema.sql may contain multiple statements)
    const statements = schema.split(/;\s*\n/).map(s => s.trim()).filter(Boolean);
    for (const stmt of statements) {
      await pool.query(stmt);
    }

    // Clear old data
    await pool.query("DELETE FROM tasks");
    await pool.query("DELETE FROM users");

    // Insert sample user
    const hashedPassword = await bcrypt.hash("password123", 10);
    const [userResult] = await pool.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      ["Demo User", "demo@example.com", hashedPassword]
    );

    const userId = userResult.insertId;

    // Insert sample task with explicit column names and trimmed status
    await pool.query(
      `INSERT INTO tasks 
        (title, description, status, user_id) 
       VALUES 
        (?, ?, ?, ?)`,
      ["First Task", "This is a seeded task.", "pending".trim(), userId]
    );

    console.log("✅ Database seeded successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding database:", err);
    process.exit(1);
  }
}

seed();
