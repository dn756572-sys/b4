import { dbPool } from './sql-server-pool.js';
import { logger } from '../logging/logger.js';
import fs from 'fs/promises';
import path from 'path';

class MigrationRunner {
  constructor() {
    this.migrationsTable = 'schema_migrations';
  }

  async ensureMigrationsTable() {
    const checkTableQuery = `
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='${this.migrationsTable}' AND xtype='U')
      CREATE TABLE ${this.migrationsTable} (
        id INT IDENTITY PRIMARY KEY,
        version VARCHAR(255) NOT NULL UNIQUE,
        name VARCHAR(500) NOT NULL,
        applied_at DATETIME2 DEFAULT GETDATE()
      )
    `;
    await dbPool.query(checkTableQuery);
  }

  async getAppliedMigrations() {
    await this.ensureMigrationsTable();
    const result = await dbPool.query(`SELECT version FROM ${this.migrationsTable}`);
    return result.map(row => row.version);
  }

  async runMigrations(migrationsPath) {
    try {
      const files = await fs.readdir(migrationsPath);
      const sqlFiles = files.filter(f => f.endsWith('.sql')).sort();
      const appliedMigrations = await this.getAppliedMigrations();

      for (const file of sqlFiles) {
        const version = file.split('-')[0];
        
        if (!appliedMigrations.includes(version)) {
          logger.info(`Running migration: ${file}`);
          
          const filePath = path.join(migrationsPath, file);
          const sqlContent = await fs.readFile(filePath, 'utf8');
          
          // Split by GO statements (common in SQL Server)
          const statements = sqlContent.split(/^GO$/im).filter(stmt => stmt.trim());
          
          for (const statement of statements) {
            if (statement.trim()) {
              await dbPool.query(statement);
            }
          }

          // Record migration
          await dbPool.query(
            `INSERT INTO ${this.migrationsTable} (version, name) VALUES (@version, @name)`,
            { version, name: file }
          );

          logger.info(`Migration ${file} completed successfully`);
        }
      }

      logger.info('All migrations completed');
    } catch (error) {
      logger.error('Migration failed:', error);
      throw error;
    }
  }

  async rollback(migrationsPath, targetVersion = null) {
    // Implementation for rollback functionality
    logger.warn('Rollback functionality not yet implemented');
  }
}

export const migrationRunner = new MigrationRunner();