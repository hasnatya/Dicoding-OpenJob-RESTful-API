exports.shorthands = undefined;

exports.up = (pgm) => {
    pgm.createTable('bookmarks', {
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
        job_id: {
            type: 'uuid',
            notNull: true,
            references: 'jobs(id)',
            onDelete: 'CASCADE'
        },
        created_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('current_timestamp')
        }
    });

    pgm.addConstraint('bookmarks', 'bookmarks_user_job_unique', {
        unique: ['user_id', 'job_id']
    });

    pgm.createIndex('bookmarks', 'user_id', {
        name: 'idx_bookmarks_user_id'
    });

    pgm.createIndex('bookmarks', 'job_id', {
        name: 'idx_bookmarks_job_id'
    });
};

exports.down = (pgm) => {
    pgm.dropTable('bookmarks');
};