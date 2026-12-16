import { useEffect, useState } from 'react'
import { pricingPlans } from '../data/content'
import { apiGet } from './api'

export function formatInr(amount) {
  const n = Number(amount) || 0
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

function parseExtraFeatures(plan) {
  if (Array.isArray(plan?.features)) {
    return plan.features.filter((f) => typeof f === 'string' && f.trim().length > 0)
  }
  if (typeof plan?.featuresJson === 'string' && plan.featuresJson.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(plan.featuresJson)
      if (Array.isArray(parsed)) {
        return parsed.filter((f) => typeof f === 'string' && f.trim().length > 0)
      }
    } catch {
      /* ignore malformed featuresJson */
    }
  }
  return []
}

export function mapBackendPlan(plan, index, total) {
  const features = []
  const maxBranches = plan.maxBranches
  const maxUsers = plan.maxCashierUsers ?? plan.maxUsers
  if (maxBranches) {
    features.push(`Up to ${maxBranches} branch${maxBranches === 1 ? '' : 'es'}`)
  }
  if (maxUsers) {
    features.push(`Up to ${maxUsers} cashier user${maxUsers === 1 ? '' : 's'}`)
  }
  if (plan.maxProducts) {
    features.push(`Up to ${Number(plan.maxProducts).toLocaleString('en-IN')} products`)
  }
  if (plan.enableGst) features.push('GST invoices and tax reports')
  if (plan.enableOfflinePos) features.push('Offline billing with auto sync')
  if (plan.enablePrinterCustomization) features.push('58mm & 80mm thermal printer setup')
  if (plan.enableReports) features.push('Daily sales & tax summary reports')

  for (const extra of parseExtraFeatures(plan)) {
    if (!features.includes(extra)) features.push(extra)
  }

  const isFree = Number(plan.monthlyPrice || 0) === 0 && Number(plan.yearlyPrice || 0) === 0
  const monthlyPrice = formatInr(plan.monthlyPrice)
  const yearlyPrice = formatInr(plan.yearlyPrice)
  const featured = index === Math.floor(total / 2)

  return {
    id: plan.id,
    planCode: plan.planCode,
    name: plan.planName || plan.name,
    body: plan.description || 'Complete billing, GST and offline counter setup.',
    price: monthlyPrice,
    monthlyPrice,
    yearlyPrice,
    period: isFree ? `${plan.trialDurationDays || 14}-day free trial` : 'per month, per store',
    features,
    cta: isFree ? 'Start free trial' : 'Get started',
    href: '/login',
    highlight: featured,
    badge: featured ? 'Most picked' : undefined,
  }
}

export function usePublicPlans() {
  const [plans, setPlans] = useState(pricingPlans)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    apiGet('/public/plans', controller.signal)
      .then((res) => {
        const raw = Array.isArray(res.data) ? res.data : []
        const curated = raw
          .filter(
            (p) =>
              p?.isActive !== false &&
              !(String(p?.planCode || '').startsWith('ENT_') && p?.description === 'Custom test plan'),
          )
          .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
        if (curated.length >= 2) {
          setPlans(curated.map((p, idx) => mapBackendPlan(p, idx, curated.length)))
        }
      })
      .catch(() => {
        /* graceful fallback to static pricingPlans */
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })
    return () => controller.abort()
  }, [])

  return { plans, loading }
}
