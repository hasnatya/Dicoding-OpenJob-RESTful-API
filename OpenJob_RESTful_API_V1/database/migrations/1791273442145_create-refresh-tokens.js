exports.shorthands = undefined;

exports.up = (pgm) => {
    pgm.createTable('refresh_tokens', {
        id: {
            type: 'uuid',
            primaryKey: true,
            default: pgm.func('gen_random_uuid()')
        },
        user_id: {
            type: 'uuid',
            notNull: true,
            references: 'users(id)',
            onDelete: 'CASCADE'
        },
        token: {
            type: 'text',
            notNull: true,
            unique: true
        },
        created_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('current_timestamp')
        }
    });

    pgm.createIndex('refresh_tokens', 'user_id', {
        name: 'idx_refresh_tokens_user_id'
    });
};

exports.down = (pgm) => {
    pgm.dropTable('refresh_tokens');
};