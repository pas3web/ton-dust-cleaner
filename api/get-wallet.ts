import { kv } from '@vercel/kv'

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }
  
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { telegramId } = req.query

    if (!telegramId) {
      return res.status(400).json({ error: 'Missing telegram ID' })
    }

    const walletAddress = await kv.get(`telegram:${telegramId}`)

    if (!walletAddress) {
      return res.status(404).json({ error: 'Wallet not found' })
    }

    return res.status(200).json({
      address: walletAddress
    })
  } catch (error) {
    console.error('Get wallet error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}