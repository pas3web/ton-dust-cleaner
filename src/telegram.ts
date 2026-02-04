// Инициализация Telegram Mini App

// Проверяем запущено ли приложение в Telegram
export function isTelegramEnv(): boolean {
  try {
    // Проверяем наличие Telegram WebApp API
    return typeof window !== 'undefined' && !!(window as any).Telegram?.WebApp
  } catch {
    return false
  }
}

// Получаем данные пользователя Telegram (если доступны)
export function getTelegramUser() {
  try {
    if (!isTelegramEnv()) return null
    const webApp = (window as any).Telegram?.WebApp
    return webApp?.initDataUnsafe?.user || null
  } catch {
    return null
  }
}

// Инициализация Telegram Mini App
export function initTelegramApp() {
  if (!isTelegramEnv()) {
    console.log('Not running in Telegram')
    return
  }

  try {
    const webApp = (window as any).Telegram?.WebApp
    if (webApp) {
      webApp.ready()
      webApp.expand()
      console.log('Telegram Mini App initialized')
    }
  } catch (error) {
    console.error('Failed to initialize Telegram SDK:', error)
  }
}

// Закрыть Mini App
export function closeTelegramApp() {
  if (!isTelegramEnv()) return
  
  try {
    const webApp = (window as any).Telegram?.WebApp
    if (webApp?.close) {
      webApp.close()
    }
  } catch (error) {
    console.error('Failed to close Mini App:', error)
  }
}

// Показать уведомление в Telegram
export function showTelegramAlert(message: string) {
  if (!isTelegramEnv()) {
    alert(message)
    return
  }
  
  try {
    const webApp = (window as any).Telegram?.WebApp
    if (webApp?.showAlert) {
      webApp.showAlert(message)
    } else {
      alert(message)
    }
  } catch (error) {
    alert(message)
  }
}