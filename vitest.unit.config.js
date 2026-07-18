import base from './vitest.config.js'

export default { ...base, test: { ...base.test, include: ['tests/*.test.js'], exclude: ['tests/*Integration.test.js', 'tests/*Migration.test.js'] } }
