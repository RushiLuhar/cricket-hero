// API Types matching backend Pydantic models

export interface SourceChunk {
  content: string
  page_title: string
  page_url: string
  similarity_score: number
}

export interface QueryAnalysis {
  original_query: string
  is_cricket_related: boolean
}

export interface RetrievedChunk {
  content: string
  page_title: string
  page_url: string
  similarity_score: number
}

export interface RetrievalInfo {
  num_chunks_retrieved: number
  chunks: RetrievedChunk[]
}

export interface GenerationInfo {
  model: string
  temperature: number
  prompt_tokens?: number
  completion_tokens?: number
  system_prompt: string
}

export interface TimingInfo {
  retrieval_ms: number
  generation_ms: number
  total_ms: number
}

export interface DebugInfo {
  query_analysis: QueryAnalysis
  retrieval: RetrievalInfo
  generation: GenerationInfo
  timing: TimingInfo
}

export interface ChatRequest {
  question: string
  include_debug: boolean
}

export interface ChatResponse {
  answer: string
  sources: SourceChunk[]
  debug?: DebugInfo
}

export interface IndexRequest {
  url: string
}

export interface IndexResponse {
  success: boolean
  message: string
  page_id?: string
  title?: string
  num_chunks?: number
}

export interface PageInfo {
  page_id: string
  title: string
  url: string
  num_chunks: number
  indexed_at: string
}

export interface PagesResponse {
  pages: PageInfo[]
  total: number
}

export interface DeleteResponse {
  success: boolean
  message: string
}

// Chat message type for UI
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: SourceChunk[]
  debug?: DebugInfo
  timestamp: Date
}
