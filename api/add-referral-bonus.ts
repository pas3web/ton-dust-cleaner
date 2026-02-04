import { kv } from '@vercel/kv'

interface AddBonusRequest {
  userAddress: string
  amount: number
}

export default async function handler(req: any, res: any) {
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
    const { userAddress, amount }: AddBonusRequest = req.body

    if (!userAddress || !amount) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    // Получаем реферера этого пользователя
    const referrerCode = await kv.get(`referrer:${userAddress}`)

    if (!referrerCode) {
      return res.status(200).json({ success: true, bonus: 0 })
    }

    // Увеличиваем заработок реферера
    const currentEarnings = await kv.get(`earnings:${referrerCode}`) || 0
    const newEarnings = Number(currentEarnings) + amount
    await kv.set(`earnings:${referrerCode}`, newEarnings)

    return res.status(200).json({
      success: true,
      referrerCode,
      bonus: amount,
      totalEarnings: newEarnings
    })
  } catch (error) {
    console.error('Add bonus error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}