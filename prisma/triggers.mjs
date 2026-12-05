// Database events: every change to the Product table (from the admin, a script, psql…) sends
// NOTIFY products_changed. The app LISTENs for it, clears its cache and pushes the update to browsers.
const STATEMENTS = [
  `CREATE OR REPLACE FUNCTION notify_products_changed() RETURNS trigger AS $$
   BEGIN
     PERFORM pg_notify('products_changed', json_build_object('op', TG_OP, 'at', floor(extract(epoch from clock_timestamp()) * 1000))::text);
     RETURN NULL;
   END;
   $$ LANGUAGE plpgsql`,
  `DROP TRIGGER IF EXISTS products_changed ON "Product"`,
  `DROP TRIGGER IF EXISTS products_truncated ON "Product"`,
  // Once per statement, so a bulk change of 500 rows is still a single event
  `CREATE TRIGGER products_changed AFTER INSERT OR UPDATE OR DELETE ON "Product"
   FOR EACH STATEMENT EXECUTE FUNCTION notify_products_changed()`,
  `CREATE TRIGGER products_truncated AFTER TRUNCATE ON "Product"
   FOR EACH STATEMENT EXECUTE FUNCTION notify_products_changed()`,
  // Categories feed the same lists (shop filters, admin menus), so they send the same event
  `DROP TRIGGER IF EXISTS categories_changed ON "Category"`,
  `CREATE TRIGGER categories_changed AFTER INSERT OR UPDATE OR DELETE ON "Category"
   FOR EACH STATEMENT EXECUTE FUNCTION notify_products_changed()`,
]

/** Installs (or refreshes) the trigger. Safe to run on every start. */
export async function installTriggers(prisma) {
  for (const sql of STATEMENTS) await prisma.$executeRawUnsafe(sql)
}
