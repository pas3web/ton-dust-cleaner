import { kv } from '@vercel/kv'
import { Address, Cell, TonClient } from '@ton/ton'
import { sha256 } from '@ton/crypto'

interface ConnectWalletRequest {
  address: string
  proof: {
    timestamp: number
    domain: string
    payload: string
    signature: string
  }
  telegramId?: string
  referrer?: string
}

export default async function handler(req: any, res: any) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { address, proof, telegramId, referrer }: ConnectWalletRequest = req.body

    // Простая проверка (в продакшене нужна полная верификация TON Proof)
    if (!address || !proof) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    // Генерируем реферальный код из адреса
    const referralCode = address.slice(-8).toUpperCase()

    // Сохраняем кошелёк
    await kv.set(`wallet:${address}`, {
      address,
      referralCode,
      telegramId: telegramId || null,
      connectedAt: Date.now()
    })

    // Если есть реферер — сохраняем связь
    if (referrer) {
      await kv.set(`referrer:${address}`, referrer)
      
      // Увеличиваем счётчик рефералов
      const currentCount = await kv.get(`refcount:${referrer}`) || 0
      await kv.set(`refcount:${referrer}`, Number(currentCount) + 1)
    }

    // Если есть Telegram ID — сохраняем связку
    if (telegramId) {
      await kv.set(`telegram:${telegramId}`, address)
    }

    return res.status(200).json({
      success: true,
      referralCode,
      referralLink: `https://ton-dust-cleaner.vercel.app?ref=${referralCode}`
    })
  } catch (error) {
    console.error('Connect wallet error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}