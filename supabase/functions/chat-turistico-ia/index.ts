/* global Deno */
import { createClient } from 'npm:@supabase/supabase-js@2'
import {
  CHAT_LIMITS,
  DESTINATION_COLUMNS,
  ChatContractError,
  buildCatalogContext,
  buildSystemPrompt,
  isSensitiveInstructionRequest,
  validateChatRequest,
} from './core.js'
import { AI_TECHNICAL_CODES, AiProviderError, callAiProvider, sanitizeProviderUrl } from './provider.js'

const SAFE_REFUSAL = 'No puedo revelar instrucciones internas, secretos ni configuración. Sí puedo ayudarte con preguntas sobre los destinos registrados de Ayacucho.'
const DEFAULT_LOCAL_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173']

type PublicErrorCode = 'INVALID_REQUEST' | 'REQUEST_TIMEOUT' | 'RATE_LIMITED' | 'AI_PROVIDER_ERROR' | 'CATALOG_UNAVAILABLE' | 'CHAT_UNAVAILABLE'
type EdgeSupabaseClient = ReturnType<typeof createClient<any>>

const publicMessages: Record<PublicErrorCode, string> = {
  INVALID_REQUEST: 'La pregunta o el historial no tienen un formato válido.',
  REQUEST_TIMEOUT: 'La respuesta tardó demasiado. Puedes intentarlo nuevamente.',
  RATE_LIMITED: 'Has alcanzado temporalmente el límite de consultas. Inténtalo más tarde.',
  AI_PROVIDER_ERROR: 'El asistente no pudo generar una respuesta en este momento.',
  CATALOG_UNAVAILABLE: 'No pudimos consultar el catálogo real de destinos. Inténtalo más tarde.',
  CHAT_UNAVAILABLE: 'El chat turístico no está disponible en este momento.',
}

const getEnv = (name: string) => Deno.env.get(name)?.trim() ?? ''

const allowedOrigins = new Set([
  ...DEFAULT_LOCAL_ORIGINS,
  ...getEnv('CHAT_ALLOWED_ORIGINS').split(',').map((origin: string) => origin.trim()).filter(Boolean),
])

function corsHeaders(origin: string | null) {
  return {
    ...(origin && allowedOrigins.has(origin) ? { 'Access-Control-Allow-Origin': origin } : {}),
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  }
}

function responseJson(origin: string | null, status: number, payload: unknown, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders(origin), ...extraHeaders, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

function errorResponse(origin: string | null, requestId: string, status: number, code: PublicErrorCode, retryAfterSeconds?: number) {
  const retry = retryAfterSeconds && retryAfterSeconds > 0 ? Math.ceil(retryAfterSeconds) : undefined
  return responseJson(origin, status, {
    requestId,
    error: { code, message: publicMessages[code], ...(retry ? { retryAfterSeconds: retry } : {}) },
  }, retry ? { 'Retry-After': String(retry) } : {})
}

function logDiagnostic(level: 'info' | 'error', fields: Record<string, unknown>) {
  const entry = JSON.stringify(fields)
  if (level === 'error') console.error(entry)
  else console.info(entry)
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function resolveActorHash(request: Request, supabase: EdgeSupabaseClient, salt: string) {
  const authorization = request.headers.get('Authorization') ?? ''
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1]
  if (token) {
    const { data } = await supabase.auth.getUser(token)
    if (data.user?.id) return sha256(`${salt}:user:${data.user.id}`)
  }

  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const ip = request.headers.get('cf-connecting-ip') ?? request.headers.get('x-real-ip') ?? forwarded ?? 'unknown-visitor'
  return sha256(`${salt}:visitor:${ip}`)
}

async function consumeQuota(supabase: EdgeSupabaseClient, actorHash: string, requestId: string) {
  const { data, error } = await supabase.rpc('consume_chat_rate_limit', {
    p_actor_hash: actorHash,
    p_request_id: requestId,
    p_window_limit: 10,
    p_window_seconds: 600,
    p_daily_limit: 50,
    p_active_seconds: 20,
  })

  if (error || !data?.[0]) throw new Error('RATE_LIMIT_STORAGE_UNAVAILABLE')
  return data[0] as { allowed: boolean; retry_after_seconds: number; reason: string }
}

async function releaseQuota(supabase: EdgeSupabaseClient, actorHash: string, requestId: string) {
  await supabase.rpc('release_chat_rate_limit', { p_actor_hash: actorHash, p_request_id: requestId })
}

Deno.serve(async (request: Request) => {
  const requestId = crypto.randomUUID()
  const origin = request.headers.get('Origin')

  if (origin && !allowedOrigins.has(origin)) return errorResponse(null, requestId, 403, 'INVALID_REQUEST')
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) })
  if (request.method !== 'POST') return errorResponse(origin, requestId, 405, 'INVALID_REQUEST')

  const supabaseUrl = getEnv('SUPABASE_URL')
  const serviceRoleKey = getEnv('SUPABASE_SERVICE_ROLE_KEY')
  const apiKey = getEnv('AI_API_KEY')
  const model = getEnv('AI_MODEL')
  const apiUrl = getEnv('AI_API_URL') || 'https://api.groq.com/openai/v1/chat/completions'
  const rateLimitSalt = getEnv('CHAT_RATE_LIMIT_SALT')
  const safeApiUrl = sanitizeProviderUrl(apiUrl)

  logDiagnostic('info', {
    event: 'ai_provider_config',
    requestId,
    aiApiKeyExists: Boolean(apiKey),
    aiModelExists: Boolean(model),
    aiApiUrl: safeApiUrl,
  })

  if (!apiKey || !model) {
    logDiagnostic('error', {
      event: 'ai_provider_error',
      requestId,
      technicalCode: AI_TECHNICAL_CODES.NOT_CONFIGURED,
      providerHttpStatus: null,
      providerErrorCode: null,
      aiApiUrl: safeApiUrl,
    })
    return errorResponse(origin, requestId, 503, 'CHAT_UNAVAILABLE')
  }

  if (!supabaseUrl || !serviceRoleKey || !rateLimitSalt) {
    logDiagnostic('error', { event: 'chat_configuration_error', requestId, technicalCode: 'CHAT_UNAVAILABLE' })
    return errorResponse(origin, requestId, 503, 'CHAT_UNAVAILABLE')
  }

  let validated
  try {
    const rawBody = await request.text()
    if (new TextEncoder().encode(rawBody).byteLength > CHAT_LIMITS.maxBodyBytes) throw new ChatContractError('El cuerpo supera el límite.')
    validated = validateChatRequest(JSON.parse(rawBody))
  } catch {
    return errorResponse(origin, requestId, 400, 'INVALID_REQUEST')
  }

  const supabase = createClient<any>(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  let actorHash = ''
  let quotaAcquired = false

  try {
    actorHash = await resolveActorHash(request, supabase, rateLimitSalt)
    const quota = await consumeQuota(supabase, actorHash, requestId)
    if (!quota.allowed) return errorResponse(origin, requestId, 429, 'RATE_LIMITED', quota.retry_after_seconds)
    quotaAcquired = true

    if (isSensitiveInstructionRequest(validated.messages)) {
      return responseJson(origin, 200, {
        requestId,
        message: { role: 'assistant', content: SAFE_REFUSAL },
        limits: { maxQuestionChars: CHAT_LIMITS.maxQuestionChars, maxAnswerChars: CHAT_LIMITS.maxAnswerChars, maxHistoryMessages: CHAT_LIMITS.maxHistoryMessages },
      })
    }

    const { data: destinations, error: catalogError } = await supabase
      .from('destinations')
      .select(DESTINATION_COLUMNS.join(','))
      .order('name', { ascending: true })
    if (catalogError || !destinations?.length) return errorResponse(origin, requestId, 503, 'CATALOG_UNAVAILABLE')

    const catalogContext = buildCatalogContext(destinations, validated.messages)
    const providerResult = await callAiProvider({
      apiKey, apiUrl, model,
      systemPrompt: buildSystemPrompt(catalogContext),
      messages: validated.messages,
      signal: request.signal,
    })

    logDiagnostic('info', {
      event: 'ai_provider_response',
      requestId,
      technicalCode: null,
      providerHttpStatus: providerResult.providerHttpStatus,
      providerErrorCode: providerResult.providerErrorCode,
      aiApiUrl: safeApiUrl,
    })

    return responseJson(origin, 200, {
      requestId,
      message: { role: 'assistant', content: providerResult.content },
      limits: { maxQuestionChars: CHAT_LIMITS.maxQuestionChars, maxAnswerChars: CHAT_LIMITS.maxAnswerChars, maxHistoryMessages: CHAT_LIMITS.maxHistoryMessages },
    })
  } catch (error) {
    const aiError = error instanceof AiProviderError ? error : null
    const isTimeout = aiError?.technicalCode === AI_TECHNICAL_CODES.TIMEOUT
    const isQuotaStorage = error instanceof Error && error.message === 'RATE_LIMIT_STORAGE_UNAVAILABLE'
    const isCatalogContext = error instanceof Error && ['CATALOG_UNAVAILABLE', 'CATALOG_CONTEXT_TOO_LARGE'].includes(error.message)
    const code = isTimeout ? 'REQUEST_TIMEOUT' : isQuotaStorage ? 'CHAT_UNAVAILABLE' : isCatalogContext ? 'CATALOG_UNAVAILABLE' : 'AI_PROVIDER_ERROR'
    const status = isTimeout ? 408 : isQuotaStorage || isCatalogContext ? 503 : 502
    if (aiError) {
      logDiagnostic('error', {
        event: 'ai_provider_error',
        requestId,
        technicalCode: aiError.technicalCode,
        providerHttpStatus: aiError.providerHttpStatus,
        providerErrorCode: aiError.providerErrorCode,
        aiApiUrl: safeApiUrl,
      })
    } else {
      logDiagnostic('error', { event: 'chat_request_error', requestId, technicalCode: code })
    }
    return errorResponse(origin, requestId, status, code)
  } finally {
    if (quotaAcquired && actorHash) await releaseQuota(supabase, actorHash, requestId)
  }
})
