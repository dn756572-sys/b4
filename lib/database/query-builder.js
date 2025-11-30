class QueryBuilder {
  constructor(tableName) {
    this.tableName = tableName;
    this.fields = ['*'];
    this.whereConditions = [];
    this.orderByFields = [];
    this.limitValue = null;
    this.offsetValue = null;
    this.joins = [];
    this.parameters = {};
    this.paramCount = 0;
  }

  select(fields) {
    if (Array.isArray(fields)) {
      this.fields = fields;
    } else if (typeof fields === 'string') {
      this.fields = [fields];
    }
    return this;
  }

  where(field, operator, value) {
    const paramName = `param_${this.paramCount++}`;
    this.whereConditions.push(`${field} ${operator} @${paramName}`);
    this.parameters[paramName] = value;
    return this;
  }

  whereIn(field, values) {
    if (values.length === 0) {
      this.whereConditions.push('1=0'); // Always false for empty IN
      return this;
    }

    const paramNames = values.map((_, index) => {
      const paramName = `param_${this.paramCount++}`;
      this.parameters[paramName] = values[index];
      return `@${paramName}`;
    });

    this.whereConditions.push(`${field} IN (${paramNames.join(', ')})`);
    return this;
  }

  orderBy(field, direction = 'ASC') {
    this.orderByFields.push(`${field} ${direction}`);
    return this;
  }

  limit(limit) {
    this.limitValue = limit;
    return this;
  }

  offset(offset) {
    this.offsetValue = offset;
    return this;
  }

  join(table, condition, type = 'INNER') {
    this.joins.push(`${type} JOIN ${table} ON ${condition}`);
    return this;
  }

  build() {
    let query = `SELECT ${this.fields.join(', ')} FROM ${this.tableName}`;

    // Add JOINs
    if (this.joins.length > 0) {
      query += ' ' + this.joins.join(' ');
    }

    // Add WHERE conditions
    if (this.whereConditions.length > 0) {
      query += ' WHERE ' + this.whereConditions.join(' AND ');
    }

    // Add ORDER BY
    if (this.orderByFields.length > 0) {
      query += ' ORDER BY ' + this.orderByFields.join(', ');
    }

    // Add LIMIT and OFFSET (SQL Server style)
    if (this.limitValue !== null) {
      if (this.orderByFields.length === 0) {
        query += ' ORDER BY (SELECT NULL)';
      }
      query += ` OFFSET ${this.offsetValue || 0} ROWS FETCH NEXT ${this.limitValue} ROWS ONLY`;
    }

    return {
      query,
      parameters: this.parameters
    };
  }

  async execute() {
    const { query, parameters } = this.build();
    const dbPool = (await import('./sql-server-pool.js')).dbPool;
    return await dbPool.query(query, parameters);
  }
}

export const queryBuilder = (tableName) => new QueryBuilder(tableName);