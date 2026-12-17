#!/usr/bin/env node
// Contrôle les règles de table-design sur les *.orm-entity.ts :
// 7 colonnes maximum, aucune colonne de statut, aucun id généré par la base.
// Usage : node .claude/skills/table-design/scripts/check-tables.mjs [dossier]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const MAX_COLUMNS = 7;
const COLUMN = /@(?:PrimaryColumn|PrimaryGeneratedColumn|Column|CreateDateColumn|UpdateDateColumn|DeleteDateColumn|VersionColumn|JoinColumn)\s*\(/g;
const STATUS = /^\s*(?:@\w+\([^\n]*\)\s*)?(?:readonly\s+)?(\w*status|state)[!?]?\s*:/gim;

const root = process.argv[2] ?? 'backend/src';
if (!existsSync(root)) {
  console.error(`Dossier introuvable : ${root}`);
  process.exit(2);
}

const files = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.orm-entity.ts') && !file.includes('node_modules'))
  .map((file) => path.join(root, file));

const problems = [];
for (const file of files) {
  const source = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  for (const entity of source.split(/(?=@Entity\s*\()/).filter((part) => part.startsWith('@Entity'))) {
    const name = /class\s+(\w+)/.exec(entity)?.[1] ?? '?';
    const columns = entity.match(COLUMN)?.length ?? 0;
    if (columns > MAX_COLUMNS) problems.push(`${file} (${name}) : ${columns} colonnes, maximum ${MAX_COLUMNS}. Découper la table.`);
    for (const [, field] of entity.matchAll(STATUS)) {
      problems.push(`${file} (${name}) : champ « ${field} ». Le statut se déduit de <x>_completed_steps.`);
    }
    if (entity.includes('@PrimaryGeneratedColumn')) problems.push(`${file} (${name}) : id généré par la base interdit.`);
  }
}

console.log(`${files.length} fichier(s) d'entité contrôlé(s).`);
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
