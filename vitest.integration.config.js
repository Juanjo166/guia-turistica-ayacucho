import base from './vitest.config.js'

export default { ...base, test: { ...base.test, include: ['tests/*Integration.test.js', 'tests/*Migration.test.js', 'tests/integration/**/*.test.js'], exclude: [], environment: 'node' } }
