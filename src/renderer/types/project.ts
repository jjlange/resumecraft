export interface Project {
  id: string
  name: string
  html: string
  messages: { id: number; role: 'user' | 'assistant'; content: string }[]
  createdAt: number
}
