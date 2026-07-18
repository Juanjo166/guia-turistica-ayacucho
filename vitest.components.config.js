import base from './vitest.config.js'

export default { ...base, test: { ...base.test, include: ['tests/components/**/*.test.jsx'], exclude: [], environment: 'jsdom' } }
