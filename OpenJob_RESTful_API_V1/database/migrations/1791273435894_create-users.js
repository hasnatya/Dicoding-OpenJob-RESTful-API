exports.shorthands = undefined;

exports.up = (pgm) => {
    pgm.createExtension('pgcrypto', { ifNotExists: true });

    pgm.createTable('users', {
        id: {
            type: 'uuid',
            primaryKey: true,
            default: pgm.func('gen_random_uuid()')
        },
        name: {
            type: 'varchar(100)',
            notNull: true
        },
        email: {
            type: 'varchar(255)',
            notNull: true,
            unique: true
        },
        password: {
            type: 'text',
            notNull: true
        },
        role: {
            type: 'varchar(20)',
            notNull: true,
            default: 'user'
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

    pgm.addConstraint('users', 'users_role_check', {
        check: "role IN ('user', 'admin')"
    });
};

exports.down = (pgm) => {
    pgm.dropTable('users');
};