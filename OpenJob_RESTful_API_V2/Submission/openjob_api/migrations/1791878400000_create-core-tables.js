exports.up = (pgm) => {
  const timestamps = () => ({
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('CURRENT_TIMESTAMP') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('CURRENT_TIMESTAMP') },
  });
  pgm.createTable('users', {
    id: { type: 'varchar(80)', primaryKey: true }, name: { type: 'varchar(120)', notNull: true },
    email: { type: 'varchar(255)', notNull: true, unique: true },
    password: { type: 'text', notNull: true }, role: { type: 'varchar(20)', notNull: true, default: 'user' },
    ...timestamps(),
  });
  pgm.createTable('authentications', {
    token_hash: { type: 'varchar(64)', primaryKey: true },
    user_id: { type: 'varchar(80)', references: 'users', notNull: true, onDelete: 'CASCADE' },
    expires_at: { type: 'timestamptz', notNull: true },
  });
  pgm.createTable('companies', {
    id: { type: 'varchar(80)', primaryKey: true }, name: { type: 'varchar(255)', notNull: true },
    location: { type: 'varchar(255)', notNull: true }, description: { type: 'text', notNull: true, default: '' },
    owner_id: { type: 'varchar(80)', notNull: true, references: 'users' },
    ...timestamps(), deleted_at: 'timestamptz',
  });
  pgm.createTable('categories', {
    id: { type: 'varchar(80)', primaryKey: true }, name: { type: 'varchar(255)', notNull: true },
    owner_id: { type: 'varchar(80)', notNull: true, references: 'users' },
    ...timestamps(), deleted_at: 'timestamptz',
  });
  pgm.createTable('jobs', {
    id: { type: 'varchar(80)', primaryKey: true },
    company_id: { type: 'varchar(80)', notNull: true, references: 'companies' },
    category_id: { type: 'varchar(80)', notNull: true, references: 'categories' },
    owner_id: { type: 'varchar(80)', notNull: true, references: 'users' },
    title: { type: 'varchar(255)', notNull: true }, description: { type: 'text', notNull: true },
    job_type: { type: 'varchar(30)', notNull: true }, experience_level: { type: 'varchar(30)', notNull: true },
    location_type: { type: 'varchar(20)', notNull: true }, location_city: { type: 'varchar(255)', notNull: true, default: '' },
    salary_min: { type: 'integer', notNull: true, default: 0, check: 'salary_min >= 0' },
    salary_max: { type: 'integer', notNull: true, default: 0, check: 'salary_max >= salary_min' },
    is_salary_visible: { type: 'boolean', notNull: true, default: false },
    status: { type: 'varchar(10)', notNull: true, default: 'open', check: "status IN ('open','close')" },
    ...timestamps(), deleted_at: 'timestamptz',
  });
  pgm.createTable('applications', {
    id: { type: 'varchar(80)', primaryKey: true },
    user_id: { type: 'varchar(80)', notNull: true, references: 'users' },
    job_id: { type: 'varchar(80)', notNull: true, references: 'jobs' },
    status: { type: 'varchar(20)', notNull: true, default: 'pending',
      check: "status IN ('pending','reviewed','interview','accepted','rejected')" },
    ...timestamps(), deleted_at: 'timestamptz', notification_sent_at: 'timestamptz',
  });
  pgm.createIndex('applications', ['user_id', 'job_id'], { unique: true, where: 'deleted_at IS NULL', name: 'applications_unique_active' });
  pgm.createTable('bookmarks', {
    id: { type: 'varchar(80)', primaryKey: true },
    user_id: { type: 'varchar(80)', notNull: true, references: 'users', onDelete: 'CASCADE' },
    job_id: { type: 'varchar(80)', notNull: true, references: 'jobs', onDelete: 'CASCADE' },
    ...timestamps(),
  });
  pgm.addConstraint('bookmarks', 'bookmarks_unique_user_job', { unique: ['user_id', 'job_id'] });
  for (const [table, columns] of [['jobs', ['company_id']], ['jobs', ['category_id']], ['jobs', ['owner_id']],
    ['applications', ['user_id']], ['applications', ['job_id']], ['companies', ['owner_id']]]) pgm.createIndex(table, columns);
};
exports.down = (pgm) => {
  for (const table of ['bookmarks', 'applications', 'jobs', 'categories', 'companies', 'authentications', 'users']) pgm.dropTable(table);
};
