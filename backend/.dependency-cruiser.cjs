// Règles d'architecture de `npm run arch`. À copier dans backend/.dependency-cruiser.cjs
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'domain-is-pure',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/domain/' },
      to: { pathNot: ['^src/modules/$1/domain/', '^src/shared/domain/', 'node_modules'] },
    },
    {
      name: 'domain-no-framework',
      severity: 'error',
      from: { path: '^src/(modules/[^/]+|shared)/domain/' },
      to: { path: '(^|node_modules/)(@nestjs|typeorm|zod|pg)(/|$)' },
    },
    {
      name: 'application-no-infra',
      severity: 'error',
      from: { path: '^src/(modules/[^/]+|shared)/application/' },
      to: { path: ['/infrastructure/', '(^|node_modules/)(typeorm|pg|express)(/|$)'] },
    },
    {
      name: 'no-foreign-infra',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/' },
      to: { path: '^src/modules/[^/]+/infrastructure/', pathNot: ['^src/modules/$1/', '/infrastructure/[^/]+\\.module\\.ts$'] },
    },
    {
      name: 'no-express',
      severity: 'error',
      from: { path: '^src/' },
      to: { path: '(^|node_modules/)(express|@nestjs/platform-express)(/|$)' },
    },
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
    },
  },
};
