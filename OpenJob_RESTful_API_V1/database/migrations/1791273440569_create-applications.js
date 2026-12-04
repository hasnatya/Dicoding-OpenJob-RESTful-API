exports.shorthands = undefined;

exports.up = (pgm) => {
    pgm.createTable('applications', {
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
        status: {
            type: 'varchar(30)',
            notNull: true,
            default: 'pending'
        },
        created_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('current_timestamp')
        },
        updated_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('current_timestamp')
        }
    });

    pgm.addConstraint('applications', 'applications_status_check', {
        check: "status IN ('pending', 'accepted', 'rejected')"
    });

    pgm.addConstraint('applications', 'applications_user_job_unique', {
        unique: ['user_id', 'job_id']
    });

    pgm.createIndex('applications', 'user_id', {
        name: 'idx_applications_user_id'
    });

    pgm.createIndex('applications', 'job_id', {
        name: 'idx_applications_job_id'
    });
};

exports.down = (pgm) => {
    pgm.dropTable('applications');
};