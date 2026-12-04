exports.shorthands = undefined;

exports.up = (pgm) => {
    pgm.createTable('jobs', {
        id: {
            type: 'uuid',
            primaryKey: true,
            default: pgm.func('gen_random_uuid()')
        },
        company_id: {
            type: 'uuid',
            notNull: true,
            references: 'companies(id)',
            onDelete: 'CASCADE'
        },
        category_id: {
            type: 'uuid',
            notNull: true,
            references: 'categories(id)',
            onDelete: 'RESTRICT'
        },
        title: {
            type: 'varchar(200)',
            notNull: true
        },
        description: {
            type: 'text',
            notNull: true
        },
        job_type: {
            type: 'varchar(30)',
            notNull: true
        },
        experience_level: {
            type: 'varchar(30)',
            notNull: true
        },
        location_type: {
            type: 'varchar(30)',
            notNull: true
        },
        location_city: {
            type: 'varchar(100)'
        },
        salary_min: {
            type: 'numeric(15,2)'
        },
        salary_max: {
            type: 'numeric(15,2)'
        },
        is_salary_visible: {
            type: 'boolean',
            notNull: true,
            default: true
        },
        status: {
            type: 'varchar(30)',
            notNull: true,
            default: 'open'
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

    pgm.addConstraint('jobs', 'jobs_salary_check', {
        check: 'salary_min IS NULL OR salary_max IS NULL OR salary_min <= salary_max'
    });

    pgm.addConstraint('jobs', 'jobs_status_check', {
        check: "status IN ('open', 'close')"
    });

    pgm.addConstraint('jobs', 'jobs_job_type_check', {
        check: "job_type IN ('full-time', 'part-time', 'contract', 'internship')"
    });

    pgm.addConstraint('jobs', 'jobs_experience_check', {
        check: "experience_level IN ('junior', 'mid', 'senior')"
    });

    pgm.addConstraint('jobs', 'jobs_location_type_check', {
        check: "location_type IN ('remote', 'onsite', 'hybrid')"
    });

    pgm.createIndex('jobs', 'company_id', {
        name: 'idx_jobs_company_id'
    });

    pgm.createIndex('jobs', 'category_id', {
        name: 'idx_jobs_category_id'
    });

    pgm.createIndex('jobs', 'title', {
        name: 'idx_jobs_title'
    });
};

exports.down = (pgm) => {
    pgm.dropTable('jobs');
};