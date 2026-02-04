import { useState, useEffect } from 'react'
import { useTonConnectUI } from '@tonconnect/ui-react'
import { useWalletData } from './useWalletData'
import { ReferralStats } from './components/ReferralStats'
import {
  getReferralCodeFromUrl,
  saveReferrer,
  getReferrer,
  addReferralEarnings,
  incrementReferralCount,
  calculateServiceFee,
  calculateReferralBonus,
} from './utils/referral'
import './App.css'
import { isTelegramEnv, closeTelegramApp } from './telegram'

// ─── Функция: сокращаем адрес кошелька для отображения ───
function shortenAddress(address: string): string {
  if (!address) return ''
  return address.slice(0, 6) + '...' + address.slice(-4)
}

// ─── Главный компонент приложения ───
function App() {
  const [tonConnectUI] = useTonConnectUI()
  const { tokens, loading, error, loadTokens, reset, toggleToken, toggleAll, removeSelected } = useWalletData()
  const [showReferralStats, setShowReferralStats] = useState(false)

  const wallet = tonConnectUI.wallet?.account?.address || null

  // При загрузке страницы проверяем реф-ссылку
  useEffect(() => {
    const refCode = getReferralCodeFromUrl()
    if (refCode) {
      console.log('Referral code detected:', refCode)
      saveReferrer(refCode)
      // Увеличиваем счётчик рефералов (пока локально)
      incrementReferralCount(refCode)
    }
  }, [])

  // Когда кошелёк подключается или отключается
  useEffect(() => {
    if (wallet) {
      loadTokens(wallet)
    } else {
      reset()
    }
  }, [wallet, loadTokens, reset])

  // Подключить кошелёк
  const handleConnect = async () => {
    if (tonConnectUI.connected) {
      await tonConnectUI.disconnect()
    }
    await tonConnectUI.connectWallet()
  }

  // Отключить кошелёк
const handleDisconnect = async () => {
  await tonConnectUI.disconnect()
  // Если в Telegram — закрываем Mini App после отключения
  if (isTelegramEnv()) {
    setTimeout(() => closeTelegramApp(), 500)
  }
}

  // Количество выбранных токенов
  const selectedCount = tokens.filter(t => t.selected).length

  // Сумма замороженного TON во всех выбранных токенах
  const totalFrozen = tokens
    .filter(t => t.selected)
    .reduce((sum, t) => sum + parseFloat(t.frozen), 0)

  // Расчёт комиссии
  const gasCost = 0.05 // Примерная стоимость газа (можно будет уточнить)
  const feeCalc = calculateServiceFee(totalFrozen, gasCost)
  
  // Проверяем есть ли реферер
  const referrer = getReferrer()
  const referralCalc = referrer ? calculateReferralBonus(feeCalc.serviceFee, 20) : null

  // Обработка нажатия «Очистить»
  const handleBurn = async () => {
    // Здесь будет реальная транзакция сжигания
    // Пока просто эмулируем и начисляем рефералу
    
    if (referralCalc) {
      // Начисляем реферальный бонус
      addReferralEarnings(referrer!, referralCalc.referralBonus)
      console.log(`Referral bonus credited: ${referralCalc.referralBonus} TON to ${referrer}`)
    }
    
    // Убираем выбранные токены из списка (как эмуляция успешного сжигания)
    removeSelected()
  }

  // ─── Рендер: кошелёк не подключён ───
  if (!wallet) {
    return (
      <div className="app">
        <div className="header">
          <span className="header-icon">🔥</span>
          <h1>TON Dust Cleaner</h1>
          <p>Очисти свой кошелёк от мусорных токенов и верни замороженный TON обратно</p>
        </div>
        <div className="connect-section">
          <button className="connect-btn" onClick={handleConnect}>
            Подключить кошелёк
          </button>
          <p className="connect-hint">Поддерживается Tonkeeper, Wallet и другие TON-кошельки</p>
        </div>
      </div>
    )
  }

  // ─── Рендер: ошибка загрузки ───
  if (error) {
    return (
      <div className="app">
        <div className="wallet-info">
          <div className="wallet-info-left">
            <div className="wallet-dot"></div>
            <span className="wallet-address">{shortenAddress(wallet)}</span>
          </div>
          <button className="disconnect-btn" onClick={handleDisconnect}>Отключить</button>
        </div>
        <div className="empty-state">
          <span className="empty-icon">⚠️</span>
          <p className="empty-title">Ошибка</p>
          <p className="empty-desc">{error}</p>
          <button className="connect-btn" onClick={() => loadTokens(wallet)} style={{ marginTop: 16 }}>
            Попробовать снова
          </button>
        </div>
      </div>
    )
  }

  // ─── Рендер: загрузка токенов ───
  if (loading) {
    return (
      <div className="app">
        <div className="wallet-info">
          <div className="wallet-info-left">
            <div className="wallet-dot"></div>
            <span className="wallet-address">{shortenAddress(wallet)}</span>
          </div>
          <button className="disconnect-btn" onClick={handleDisconnect}>Отключить</button>
        </div>
        <div className="loading-state">
          <div className="spinner"></div>
          <p className="loading-text">Сканируем кошелёк...</p>
        </div>
      </div>
    )
  }

  // ─── Рендер: нет мусорных токенов ───
  if (tokens.length === 0) {
    return (
      <div className="app">
        <div className="wallet-info">
          <div className="wallet-info-left">
            <div className="wallet-dot"></div>
            <span className="wallet-address">{shortenAddress(wallet)}</span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              className="disconnect-btn" 
              onClick={() => setShowReferralStats(true)}
              style={{ marginRight: '8px' }}
            >
              💰 Статистика
            </button>
            <button className="disconnect-btn" onClick={handleDisconnect}>Отключить</button>
          </div>
        </div>
        <div className="empty-state">
          <span className="empty-icon">✨</span>
          <p className="empty-title">Кошелёк чист!</p>
          <p className="empty-desc">В твоём кошельке нет мусорных токенов. Заходи снова после того как появятся новые.</p>
        </div>
        
        {showReferralStats && (
          <ReferralStats 
            walletAddress={wallet} 
            onClose={() => setShowReferralStats(false)} 
          />
        )}
      </div>
    )
  }

  // ─── Рендер: основной экран со списком токенов ───
  return (
    <div className="app">
      <div className="wallet-info">
        <div className="wallet-info-left">
          <div className="wallet-dot"></div>
          <span className="wallet-address">{shortenAddress(wallet)}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className="disconnect-btn" 
            onClick={() => setShowReferralStats(true)}
            style={{ marginRight: '8px' }}
          >
            💰 Статистика
          </button>
          <button className="disconnect-btn" onClick={handleDisconnect}>Отключить</button>
        </div>
      </div>

      <div className="stats-bar">
        <div className="stat-card">
          <div className="stat-value">{tokens.length}</div>
          <div className="stat-label">Мусорных токенов</div>
        </div>
        <div className="stat-card">
          <div className="stat-value green">{totalFrozen.toFixed(4)}</div>
          <div className="stat-label">TON заморожено</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span className="section-title">Токены</span>
        <button
          onClick={toggleAll}
          style={{
            background: 'transparent',
            border: '1px solid #334155',
            color: '#64748b',
            borderRadius: '8px',
            padding: '4px 12px',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          {tokens.every(t => t.selected) ? 'Снять все' : 'Выбрать все'}
        </button>
      </div>

      <div className="token-list">
        {tokens.map((token, index) => (
          <div
            key={index}
            className={`token-card ${token.selected ? 'selected' : ''}`}
            onClick={() => toggleToken(index)}
          >
            <div className="token-checkbox"></div>
            <span className="token-icon">{token.icon}</span>
            <div className="token-details">
              <div className="token-name">{token.name}</div>
              <div className="token-symbol">{token.symbol}</div>
            </div>
            <div className="token-amount-info">
              <div className="token-amount">{token.amount}</div>
              <div className="token-frozen">frozen <span>{token.frozen} TON</span></div>
            </div>
          </div>
        ))}
      </div>

      {/* Блок с расчётом комиссии */}
      {selectedCount > 0 && (
        <div style={{
          background: '#111827',
          border: '1px solid #1e293b',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '12px',
          fontSize: '13px',
          color: '#94a3b8',
        }}>
          <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
            <span>Заморожено всего:</span>
            <span style={{ color: '#fff', fontWeight: 600 }}>{feeCalc.grossProfit.toFixed(4)} TON</span>
          </div>
          <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
            <span>Газ на транзакции:</span>
            <span style={{ color: '#ef4444' }}>−{gasCost.toFixed(4)} TON</span>
          </div>
          <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
            <span>Комиссия сервиса (10%):</span>
            <span style={{ color: '#ef4444' }}>−{feeCalc.serviceFee.toFixed(4)} TON</span>
          </div>
          {referralCalc && (
            <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
              <span>Бонус реферу (20%):</span>
              <span style={{ color: '#22c55e' }}>+{referralCalc.referralBonus.toFixed(4)} TON</span>
            </div>
          )}
          <div style={{
            borderTop: '1px solid #1e293b',
            marginTop: '8px',
            paddingTop: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '15px',
          }}>
            <span style={{ fontWeight: 600 }}>Ты получишь:</span>
            <span style={{ color: '#22c55e', fontWeight: 700 }}>{feeCalc.userReceives.toFixed(4)} TON</span>
          </div>
        </div>
      )}

      <div className="burn-section">
        <button
          className="burn-btn"
          onClick={handleBurn}
          disabled={selectedCount === 0}
        >
          🔥 Очистить {selectedCount} токенов
        </button>
      </div>
      
      {showReferralStats && (
        <ReferralStats 
          walletAddress={wallet} 
          onClose={() => setShowReferralStats(false)} 
        />
      )}
    </div>
  )
}

export default App