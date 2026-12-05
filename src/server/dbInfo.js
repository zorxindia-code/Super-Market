import 'server-only'
import { Prisma } from '@prisma/client'
import { prisma } from './db.js'
import { TABLES, plainRow, sqlType } from './dbTables.js'

const SAMPLE = 5 // newest rows shown per table
const delegate = (model) => prisma[model[0].toLowerCase() + model.slice(1)]

/** Keys, links and defaults for one model, from the Prisma client's own description of the schema. */
function describe(model) {
  const m = Prisma.dmmf.datamodel.models.find((x) => x.name === model)
  const links = m.fields.filter((f) => f.kind === 'object')
  const fkOf = new Map(
    links.filter((f) => f.relationFromFields?.length).map((f) => [f.relationFromFields[0], { model: f.type, field: f.relationToFields[0], onDelete: f.relationOnDelete ?? 'NoAction' }]),
  )
  const fields = new Map(m.fields.filter((f) => f.kind !== 'object').map((f) => [f.name, f]))
  const relations = links.map((f) => ({ name: f.name, model: f.type, many: f.isList, owns: !!f.relationFromFields?.length }))
  return { fields, fkOf, relations }
}

const defaultText = (f) => {
  if (!f?.hasDefaultValue) return null
  if (f.default && typeof f.default === 'object') return `${f.default.name}()`
  return String(f.default)
}

/** Every table: real column types from Postgres, keys and links from Prisma, row count and newest rows. */
export async function getDbInfo() {
  const cols = await prisma.$queryRaw`
    SELECT table_name, column_name, data_type, udt_name, character_maximum_length, numeric_precision, numeric_scale, datetime_precision, is_nullable
    FROM information_schema.columns WHERE table_schema = 'public' ORDER BY table_name, ordinal_position`

  return Promise.all(
    TABLES.map(async (t) => {
      const { fields, fkOf, relations } = describe(t.model)
      const columns = cols
        .filter((c) => c.table_name === t.model)
        .map((c) => {
          const f = fields.get(c.column_name)
          return {
            name: c.column_name,
            type: sqlType(c),
            nullable: c.is_nullable === 'YES',
            key: f?.isId ? 'PK' : f?.isUnique ? 'UNIQUE' : null,
            fk: fkOf.get(c.column_name) ?? null,
            default: defaultText(f),
          }
        })
      const d = delegate(t.model)
      const order = t.model === 'LoginAttempt' ? { start: 'desc' } : { id: 'desc' }
      const [count, rows] = await Promise.all([d.count(), d.findMany({ take: SAMPLE, orderBy: order })])
      return { ...t, columns, relations, count, rows: rows.map(plainRow) }
    }),
  )
}
