import { CHAT_LIMITS, extractProviderContent } from './core.js'

export const AI_TECHNICAL_CODES = Object.freeze({
  NOT_CONFIGURED: 'AI_NOT_CONFIGURED',
  AUTH_FAILED: 'AI_AUTH_FAILED',
  MODEL_UNAVAILABLE: 'AI_MODEL_UNAVAILABLE',
  QUOTA_EXCEEDED: 'AI_QUOTA_EXCEEDED',
  PROVIDER_ERROR: 'AI_PROVIDER_ERROR',
  TIMEOUT: 'AI_TIMEOUT',
})

const AUTH_ERROR_CODES = new Set(['invalid_api_key', 'api_key_invalid', 'authentication_error', 'unauthenticated', 'unauthorized', 'permission_denied'])
const MODEL_ERROR_CODES = new Set(['model_not_found', 'invalid_model', 'model_not_available', 'model_decommissioned', 'deployment_not_found', 'not_found'])
const QUOTA_ERROR_CODES = new Set(['insufficient_quota', 'quota_exceeded', 'billing_hard_limit_reached', 'rate_limit_exceeded', 'resource_exhausted'])

export function sanitizeProviderUrl(value) {
  try {
    const url = new URL(value)
    return `${url.origin}${url.pathname}`
  } catch {
    return 'invalid-url'
  }
}

export function buildChatCompletionsRequestBody(systemPrompt, messages, model) {
  return {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map(({ role, content }) => ({ role, content })),
    ],
    temperature: 0.2,
    max_tokens: CHAT_LIMITS.maxOutputTokens,
  }
}

export function sanitizeProviderErrorCode(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  return value.trim().replace(/[^a-zA-Z0-9_.-]/g, '_').slice(0, 80)
}

export function extractProviderErrorCode(payload) {
  const detailReason = payload?.error?.details?.find?.((detail) => typeof detail?.reason === 'string')?.reason
  return sanitizeProviderErrorCode(detailReason ?? payload?.error?.status ?? payload?.error?.code ?? payload?.error?.type ?? payload?.code)
}

export function classifyProviderError(status, providerErrorCode) {
  const normalizedCode = providerErrorCode?.toLocaleLowerCase('en-US') ?? ''
  if (status === 404 || MODEL_ERROR_CODES.has(normalizedCode)) return AI_TECHNICAL_CODES.MODEL_UNAVAILABLE
  if (status === 401 || status === 403 || AUTH_ERROR_CODES.has(normalizedCode)) return AI_TECHNICAL_CODES.AUTH_FAILED
  if (status === 429 || QUOTA_ERROR_CODES.has(normalizedCode)) return AI_TECHNICAL_CODES.QUOTA_EXCEEDED
  return AI_TECHNICAL_CODES.PROVIDER_ERROR
}

export class AiProviderError extends Error {
  constructor(technicalCode, options = {}) {
    super('AI provider request failed')
    this.name = 'AiProviderError'
    this.technicalCode = technicalCode
    this.providerHttpStatus = Number.isInteger(options.providerHttpStatus) ? options.providerHttpStatus : null
    this.providerErrorCode = sanitizeProviderErrorCode(options.providerErrorCode)
  }
}

export class ProviderTimeoutError extends AiProviderError {
  constructor() {
    super(AI_TECHNICAL_CODES.TIMEOUT)
    this.name = 'ProviderTimeoutError'
  }
}

async function readProviderPayload(response) {
  try {
    return await response.json()
  } catch {
    return null
  }
}

export async function callAiProvider({ apiKey, apiUrl, model, systemPrompt, messages, signal, fetchImpl = fetch, timeoutMs = CHAT_LIMITS.timeoutMs }) {
  const controller = new AbortController()
  let timedOut = false
  const abortFromParent = () => controller.abort(signal?.reason)
  signal?.addEventListener('abort', abortFromParent, { once: true })
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)

  try {
    const response = await fetchImpl(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(buildChatCompletionsRequestBody(systemPrompt, messages, model)),
      signal: controller.signal,
    })
    const payload = await readProviderPayload(response)
    const providerErrorCode = extractProviderErrorCode(payload)

    if (!response.ok) {
      throw new AiProviderError(classifyProviderError(response.status, providerErrorCode), {
        providerHttpStatus: response.status,
        providerErrorCode,
      })
    }

    const content = extractProviderContent(payload)
    return { content, providerHttpStatus: response.status, providerErrorCode: null }
  } catch (error) {
    if (timedOut) throw new ProviderTimeoutError()
    if (error instanceof AiProviderError) throw error
    throw new AiProviderError(AI_TECHNICAL_CODES.PROVIDER_ERROR)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abortFromParent)
  }
}
