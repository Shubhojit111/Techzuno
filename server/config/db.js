const { Sequelize } = require("sequelize");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

/* ===============================
   CREATE SEQUELIZE INSTANCE
================================ */
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    define: {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci'
    },

    /* 🔥 CONNECTION POOL (VERY IMPORTANT) */
    pool: {
      max: 5, // max connections
      min: 0,
      acquire: 60000, // wait up to 60s
      idle: 10000, // release idle connections
    },

    /* 🔥 TIMEOUT FIX */
    dialectOptions: {
      connectTimeout: 60000,
    },

    logging: false,
  },
);

sequelize.addHook("afterConnect", async (connection) => {
  const conn =
    typeof connection?.promise === "function"
      ? connection.promise()
      : connection;
  try {
    await conn.query("SET SESSION innodb_lock_wait_timeout = 10");
  } catch {}
  try {
    await conn.query("SET SESSION lock_wait_timeout = 10");
  } catch {}
});

// Add per-blog SEO columns that sequelize.sync() cannot add to an existing table.
// Idempotent: only ALTERs when the column is missing, so it is safe to run on every boot.
const ensureBlogMetaColumns = async () => {
  const blogModel = sequelize.models.blogs;
  if (!blogModel) return;

  const table = blogModel.getTableName();
  const columns = [
    { name: "metaTitle", definition: "VARCHAR(255) NULL" },
    { name: "metaDescription", definition: "TEXT NULL" },
  ];

  try {
    for (const column of columns) {
      const [rows] = await sequelize.query(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND COLUMN_NAME = :column`,
        { replacements: { table, column: column.name } },
      );

      if (rows.length === 0) {
        await sequelize.query(
          `ALTER TABLE \`${table}\` ADD COLUMN \`${column.name}\` ${column.definition}`,
        );
        console.log(`Added column "${column.name}" to "${table}"`);
      }
    }
  } catch (error) {
    console.error("Unable to ensure blog meta columns:", error.message);
  }
};

const connectDb = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database successfully connected");

    console.log(sequelize.models);

    await sequelize.sync(); // Sync models with the database
    console.log("Database synchronized successfully");

    await ensureBlogMetaColumns();

    console.log(sequelize.models)
  } catch (error) {
    console.error("Error connecting to the database:", error);
  }
};

module.exports = { sequelize, connectDb };
