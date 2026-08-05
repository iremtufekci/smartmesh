require('dotenv').config();
const { sequelize } = require('../src/config/database');

(async () => {
    const fns = await sequelize.query(
        `SELECT proname, pg_get_function_identity_arguments(p.oid) AS args
         FROM pg_proc p
         JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE proname ILIKE '%withpoints%'
         ORDER BY proname, args`,
        { type: sequelize.QueryTypes.SELECT }
    );
    console.log(fns);
    await sequelize.close();
})().catch((e) => {
    console.error(e.message);
    process.exit(1);
});
