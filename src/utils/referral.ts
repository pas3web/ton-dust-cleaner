// Утилиты для работы с реферальной системой

// Генерируем уникальный ID для пользователя
export function generateUserId(): string {
  return 'user_' + Math.random().toString(36).substring(2, 15)
}

// Генерируем реферальный код на основе адреса кошелька
export function generateReferralCode(walletAddress: string): string {
  // Берём последние 8 символов адреса и делаем uppercase
  return walletAddress.slice(-8).toUpperCase()
}

// Получаем или создаём ID текущего пользователя
export function getCurrentUserId(): string {
  let userId = localStorage.getItem('ton_dust_user_id')
  if (!userId) {
    userId = generateUserId()
    localStorage.setItem('ton_dust_user_id', userId)
  }
  return userId
}

// Сохраняем информацию о реферере (кто пригласил текущего пользователя)
export function saveReferrer(referralCode: string): void {
  // Проверяем что пользователь ещё не регистрировался
  const existingReferrer = localStorage.getItem('ton_dust_referrer')
  if (existingReferrer) {
    return // Реферер уже установлен, не меняем
  }
  
  localStorage.setItem('ton_dust_referrer', referralCode)
  console.log('Referrer saved:', referralCode)
}

// Получаем реферера текущего пользователя
export function getReferrer(): string | null {
  return localStorage.getItem('ton_dust_referrer')
}

// Получаем реферальный код текущего пользователя
export function getMyReferralCode(walletAddress: string): string {
  return generateReferralCode(walletAddress)
}

// Формируем полную реферальную ссылку
export function getReferralLink(walletAddress: string): string {
  const baseUrl = window.location.origin
  const code = generateReferralCode(walletAddress)
  return `${baseUrl}?ref=${code}`
}

// Читаем реферальный код из URL (когда пользователь переходит по реф-ссылке)
export function getReferralCodeFromUrl(): string | null {
  const params = new URLSearchParams(window.location.search)
  return params.get('ref')
}

// Сохраняем заработок реферера (пока локально, потом будет backend)
export function addReferralEarnings(referralCode: string, amount: number): void {
  const key = `ton_dust_earnings_${referralCode}`
  const current = parseFloat(localStorage.getItem(key) || '0')
  const updated = current + amount
  localStorage.setItem(key, updated.toFixed(6))
}

// Получаем общий заработок по реферальному коду
export function getReferralEarnings(referralCode: string): number {
  const key = `ton_dust_earnings_${referralCode}`
  return parseFloat(localStorage.getItem(key) || '0')
}

// Получаем количество приглашённых пользователей (пока моковые данные)
export function getReferralCount(referralCode: string): number {
  const key = `ton_dust_ref_count_${referralCode}`
  return parseInt(localStorage.getItem(key) || '0', 10)
}

// Увеличиваем счётчик приглашённых (когда новый реферал регистрируется)
export function incrementReferralCount(referralCode: string): void {
  const key = `ton_dust_ref_count_${referralCode}`
  const current = parseInt(localStorage.getItem(key) || '0', 10)
  localStorage.setItem(key, (current + 1).toString())
}

// Расчёт комиссии сервиса (10% от чистой прибыли после газа)
export function calculateServiceFee(frozenTon: number, gasCost: number = 0.05): {
  grossProfit: number
  netProfit: number
  serviceFee: number
  userReceives: number
} {
  const grossProfit = frozenTon
  const netProfit = frozenTon - gasCost
  const serviceFee = netProfit * 0.10 // 10%
  const userReceives = netProfit - serviceFee
  
  return {
    grossProfit,
    netProfit,
    serviceFee,
    userReceives,
  }
}

// Расчёт реферального бонуса (20% от комиссии сервиса для обычных пользователей)
export function calculateReferralBonus(serviceFee: number, referralPercent: number = 20): {
  referralBonus: number
  serviceNet: number
} {
  const referralBonus = serviceFee * (referralPercent / 100)
  const serviceNet = serviceFee - referralBonus
  
  return {
    referralBonus,
    serviceNet,
  }
}