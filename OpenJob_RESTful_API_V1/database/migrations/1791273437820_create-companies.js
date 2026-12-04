exports.shorthands = undefined;

exports.up = (pgm) => {
    pgm.createTable('companies', {
        id: {
            type: 'uuid',
            primaryKey: true,
            default: pgm.func('gen_random_uuid()')
        },
        name: {
            type: 'varchar(150)',
            notNull: true
        },
        location: {
            type: 'varchar(255)',
            notNull: true
        },
        description: {
            type: 'text'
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
};

exports.down = (pgm) => {
    pgm.dropTable('companies');
};