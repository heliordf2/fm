import { readFile } from 'node:fs/promises'
import { getAllRadios } from '../src/data/radioRepository.js'

const registry = JSON.parse(await readFile(new URL('../admin/stream-rights.json', import.meta.url), 'utf8'))
const radios = getAllRadios()
const records = registry.records || []
const errors = []
const byId = new Map()
for (const record of records) {
  if (byId.has(record.radioId)) errors.push(`ID duplicado no registro: ${record.radioId}`)
  byId.set(record.radioId, record)
}

for (const radio of radios) {
  const record = byId.get(radio.id)
  if (!record) { errors.push(`Registro ausente: ${radio.id}`); continue }
  if (record.catalogStreamUrl !== radio.streamUrl) errors.push(`URL divergente para ${radio.id}; revisar procedência e atualizar o registro`)
  if (record.stationWebsiteUrl !== (radio.websiteUrl || null)) errors.push(`Site oficial divergente para ${radio.id}`)
  if (!registry.statusValues.authorizationStatus.includes(record.authorizationStatus)) errors.push(`Situação de autorização inválida para ${radio.id}`)
  if (!registry.statusValues.originStatus.includes(record.originStatus)) errors.push(`Situação de origem inválida para ${radio.id}`)
  if (record.authorizationStatus === 'authorized' && (!record.authorizationEvidenceUrl || !record.authorizationReviewedAt)) {
    errors.push(`Autorização sem evidência ou data de revisão para ${radio.id}`)
  }
  if (record.originEvidence && !record.originEvidence.sourcePageUrl) errors.push(`Evidência de origem sem página fonte para ${radio.id}`)
}
for (const record of records) if (!radios.some((radio) => radio.id === record.radioId)) errors.push(`Registro sem rádio correspondente: ${record.radioId}`)

const countBy = (key) => Object.fromEntries([...new Set(records.map((record) => record[key]))].sort().map((value) => [value, records.filter((record) => record[key] === value).length]))
console.log(JSON.stringify({
  registryDate: registry.generatedAt,
  catalogRadios: radios.length,
  registeredRadios: records.length,
  originStatuses: countBy('originStatus'),
  authorizationStatuses: countBy('authorizationStatus'),
  errors,
}, null, 2))
if (errors.length) process.exitCode = 1
