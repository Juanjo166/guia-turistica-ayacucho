import { RECOMMENDATION_LIMIT } from '../data/recommendationRules.js'
import { recommendWithLocalRules, reconcileRecommendations } from '../utils/recommendationEngine.js'

export class RecommendationProviderError extends Error {
  constructor(code, cause) { super(code); this.name = 'RecommendationProviderError'; this.code = code; this.cause = cause }
}

export function createLocalRecommendationProvider() {
  return {
    name: 'local-rules',
    async recommend({ preferences, destinations, signal }) {
      if (signal?.aborted) throw new RecommendationProviderError('RECOMMENDATION_ABORTED')
      const recommendations = recommendWithLocalRules(preferences, destinations, RECOMMENDATION_LIMIT)
      if (signal?.aborted) throw new RecommendationProviderError('RECOMMENDATION_ABORTED')
      return { provider: 'local-rules', recommendations }
    },
  }
}

export function createRecommendationProvider(name = 'local-rules') {
  if (name === 'local-rules') return createLocalRecommendationProvider()
  return {
    name,
    async recommend() { throw new RecommendationProviderError('RECOMMENDATION_PROVIDER_UNAVAILABLE') },
  }
}

export function withRecommendationTimeout(provider, timeoutMs = 8000) {
  return {
    name: provider.name,
    async recommend(input) {
      const controller = new AbortController()
      const abort = () => controller.abort()
      input.signal?.addEventListener('abort', abort, { once: true })
      let timedOut = false
      const aborted = new Promise((_resolve, reject) => {
        controller.signal.addEventListener('abort', () => reject(new RecommendationProviderError(timedOut ? 'RECOMMENDATION_TIMEOUT' : 'RECOMMENDATION_ABORTED')), { once: true })
      })
      const timeout = setTimeout(() => { timedOut = true; controller.abort() }, timeoutMs)
      try {
        return await Promise.race([provider.recommend({ ...input, signal: controller.signal }), aborted])
      } finally {
        clearTimeout(timeout)
        input.signal?.removeEventListener('abort', abort)
      }
    },
  }
}

const configuredName = import.meta.env?.VITE_RECOMMENDATION_PROVIDER || 'local-rules'
export const recommendationProvider = withRecommendationTimeout(createRecommendationProvider(configuredName))

export async function generateRecommendations(input) {
  const result = await recommendationProvider.recommend(input)
  return reconcileRecommendations(result, input.destinations, RECOMMENDATION_LIMIT)
}
