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
    const { code } = req.query

    if (!code) {
      return res.status(400).json({ error: 'Missing referral code' })
    }

    // Получаем количество рефералов
    const referralsCount = await kv.get(`refcount:${code}`) || 0
    
    // Получаем заработок
    const earnings = await kv.get(`earnings:${code}`) || 0

    return res.status(200).json({
      referralCode: code,
      referralsCount: Number(referralsCount),
      totalEarned: Number(earnings)
    })
  } catch (error) {
    console.error('Get referral stats error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}