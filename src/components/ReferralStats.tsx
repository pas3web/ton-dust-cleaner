import { useState } from 'react'
import { 
  getReferralLink, 
  getMyReferralCode, 
  getReferralEarnings, 
  getReferralCount 
} from '../utils/referral'

interface ReferralStatsProps {
  walletAddress: string
  onClose: () => void
}

export function ReferralStats({ walletAddress, onClose }: ReferralStatsProps) {
  const referralCode = getMyReferralCode(walletAddress)
  const referralLink = getReferralLink(walletAddress)
  const earnings = getReferralEarnings(referralCode)
  const refCount = getReferralCount(referralCode)
  
  const [copied, setCopied] = useState(false)
  
  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px',
    }}>
      <div style={{
        background: '#111827',
        border: '1px solid #1e293b',
        borderRadius: '16px',
        padding: '32px',
        maxWidth: '500px',
        width: '100%',
      }}>
        {/* Заголовок */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#fff', margin: 0 }}>
            💰 Реферальная программа
          </h2>
          <button 
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#64748b',
              fontSize: '24px',
              cursor: 'pointer',
              padding: 0,
              width: '32px',
              height: '32px',
            }}
          >
            ×
          </button>
        </div>
        
        {/* Статистика */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <div style={{
            flex: 1,
            background: '#0a0e1a',
            border: '1px solid #1e293b',
            borderRadius: '12px',
            padding: '16px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#22c55e', marginBottom: '4px' }}>
              {earnings.toFixed(4)}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>
              TON заработано
            </div>
          </div>
          
          <div style={{
            flex: 1,
            background: '#0a0e1a',
            border: '1px solid #1e293b',
            borderRadius: '12px',
            padding: '16px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#3b82f6', marginBottom: '4px' }}>
              {refCount}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase' }}>
              Приглашено
            </div>
          </div>
        </div>
        
        {/* Условия */}
        <div style={{
          background: '#0a0e1a',
          border: '1px solid #1e293b',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '20px',
        }}>
          <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '12px' }}>
            <strong style={{ color: '#fff' }}>Условия программы:</strong>
          </div>
          <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#64748b', lineHeight: '1.8' }}>
            <li>Получай <strong style={{ color: '#22c55e' }}>20%</strong> от комиссии сервиса с каждого приглашённого</li>
            <li>Выплаты <strong style={{ color: '#22c55e' }}>пожизненные</strong> — каждый раз когда реферал использует сервис</li>
            <li>Минимальная сумма для вывода: <strong style={{ color: '#fff' }}>0.1 TON</strong></li>
          </ul>
        </div>
        
        {/* Реферальная ссылка */}
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Твоя реферальная ссылка
          </div>
          <div style={{
            background: '#0a0e1a',
            border: '1px solid #1e293b',
            borderRadius: '12px',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}>
            <input
              type="text"
              value={referralLink}
              readOnly
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                fontSize: '14px',
                fontFamily: 'monospace',
                outline: 'none',
              }}
            />
            <button
              onClick={handleCopy}
              style={{
                background: copied ? '#22c55e' : '#3b82f6',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 16px',
                color: '#fff',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
              }}
            >
              {copied ? '✓ Скопировано' : 'Копировать'}
            </button>
          </div>
        </div>
        
        {/* Подсказка */}
        <div style={{ fontSize: '12px', color: '#475569', textAlign: 'center', marginTop: '16px' }}>
          Поделись ссылкой с друзьями и начни зарабатывать!
        </div>
      </div>
    </div>
  )
}