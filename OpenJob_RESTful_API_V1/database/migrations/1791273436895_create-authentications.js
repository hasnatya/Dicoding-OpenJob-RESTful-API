exports.shorthands = undefined;

exports.up = (pgm) => {
    pgm.createTable('authentications', {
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
        created_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('current_timestamp')
        }
    });

    pgm.createIndex('authentications', 'user_id', {
        name: 'idx_authentications_user_id'
    });
};

exports.down = (pgm) => {
    pgm.dropTable('authentications');
};