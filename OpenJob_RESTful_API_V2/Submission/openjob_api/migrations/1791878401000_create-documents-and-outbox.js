exports.up = (pgm) => {
  pgm.createTable('documents', {
    id: { type: 'varchar(80)', primaryKey: true },
    user_id: { type: 'varchar(80)', notNull: true, references: 'users' },
    filename: { type: 'text', notNull: true, unique: true }, original_name: { type: 'text', notNull: true },
    mime_type: { type: 'varchar(100)', notNull: true, check: "mime_type = 'application/pdf'" },
    size: { type: 'integer', notNull: true, check: 'size > 0 AND size <= 5242880' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('CURRENT_TIMESTAMP') },
  });
  pgm.createIndex('documents', ['user_id']);
  // Transactional outbox prevents a committed application losing its notification
  // if the API process or RabbitMQ connection fails immediately after the INSERT.
  pgm.createTable('notification_outbox', {
    application_id: { type: 'varchar(80)', primaryKey: true, references: 'applications' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('CURRENT_TIMESTAMP') },
    published_at: 'timestamptz',
  });
};
exports.down = (pgm) => { pgm.dropTable('notification_outbox'); pgm.dropTable('documents'); };
