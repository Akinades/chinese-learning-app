import { api, type Deck, type Word, type UserCardRow } from '../../lib/api'

export const fetchDecks = () => api<Deck[]>('/api/decks')
/** every word of the deck, each flagged with `unlocked` */
export const fetchAllWords = (deckId: string) => api<Word[]>(`/api/decks/${deckId}/words`)
/** only words the learner has unlocked via lessons */
export const fetchWords = async (deckId: string) => (await fetchAllWords(deckId)).filter((w) => w.unlocked !== false)

export async function fetchCardsForWords(wordIds: string[]): Promise<UserCardRow[]> {
  if (wordIds.length === 0) return []
  return api<UserCardRow[]>('/api/cards/query', { method: 'POST', body: { wordIds } })
}

export async function fetchDueCount(): Promise<number> {
  return (await api<{ count: number }>('/api/cards/due-count')).count
}

export type DeckInput = { title: string; description: string; level: string }
export type WordInput = { hanzi: string; pinyin: string; meaning_th: string; example_zh: string; example_th: string }

export const createDeck = (b: DeckInput) => api<Deck>('/api/admin/decks', { method: 'POST', body: b })
export const updateDeck = (id: string, b: DeckInput) => api<Deck>(`/api/admin/decks/${id}`, { method: 'PATCH', body: b })
export const deleteDeck = (id: string) => api(`/api/admin/decks/${id}`, { method: 'DELETE' })
export const createWord = (deckId: string, b: WordInput) => api<Word>(`/api/admin/decks/${deckId}/words`, { method: 'POST', body: b })
export const updateWord = (id: string, b: WordInput) => api<Word>(`/api/admin/words/${id}`, { method: 'PATCH', body: b })
export const deleteWord = (id: string) => api(`/api/admin/words/${id}`, { method: 'DELETE' })
