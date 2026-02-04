import { useState, useCallback } from 'react'

// ─── Тип данных для токена ───
export interface DustToken {
  name: string
  symbol: string
  amount: string
  frozen: string
  icon: string
  selected: boolean
  jettonWalletAddress: string
  jettonMasterAddress: string
}

// ─── Тестовые данные (временно, пока не доработаем реальное сканирование) ───
const MOCK_TOKENS: DustToken[] = [
  { 
    name: 'DustCoin', 
    symbol: 'DUST', 
    amount: '847,200', 
    frozen: '0.0041', 
    icon: '🗑️', 
    selected: true,
    jettonWalletAddress: 'EQAAaa...',
    jettonMasterAddress: 'EQBBbb...',
  },
  { 
    name: 'MoonRat', 
    symbol: 'MRAT', 
    amount: '12,000', 
    frozen: '0.0038', 
    icon: '🐀', 
    selected: true,
    jettonWalletAddress: 'EQCCcc...',
    jettonMasterAddress: 'EQDDdd...',
  },
  { 
    name: 'Fake Notcoin', 
    symbol: 'FNOTC', 
    amount: '500,000', 
    frozen: '0.0052', 
    icon: '⚠️', 
    selected: true,
    jettonWalletAddress: 'EQEEee...',
    jettonMasterAddress: 'EQFFff...',
  },
]

// ─── Основной хук: управляет состоянием данных ───
export function useWalletData() {
  const [tokens, setTokens] = useState<DustToken[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Загрузить токены для адреса кошелька
  const loadTokens = useCallback(async (_address: string) => {
    setLoading(true)
    setError(null)
    setTokens([])

    try {
      // Эмулируем загрузку
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Пока возвращаем тестовые данные
      // На следующем этапе заменим на реальное сканирование блокчейна
      setTokens(MOCK_TOKENS)
    } catch (e) {
      setError('Не удалось загрузить данные кошелька. Попробуй снова.')
      console.error('Error fetching tokens:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  // Сбросить данные
  const reset = useCallback(() => {
    setTokens([])
    setError(null)
    setLoading(false)
  }, [])

  // Обновить выделение токена
  const toggleToken = useCallback((index: number) => {
    setTokens(prev =>
      prev.map((t, i) => (i === index ? { ...t, selected: !t.selected } : t))
    )
  }, [])

  // Выбрать все / снять выделение
  const toggleAll = useCallback(() => {
    setTokens(prev => {
      const allSelected = prev.every(t => t.selected)
      return prev.map(t => ({ ...t, selected: !allSelected }))
    })
  }, [])

  // Удалить токены из списка после сжигания
  const removeSelected = useCallback(() => {
    setTokens(prev => prev.filter(t => !t.selected))
  }, [])

  return {
    tokens,
    loading,
    error,
    loadTokens,
    reset,
    toggleToken,
    toggleAll,
    removeSelected,
  }
}