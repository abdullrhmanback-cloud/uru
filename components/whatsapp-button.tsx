'use client'

import { deobfuscatePhone } from '@/lib/obfuscate'
import { WHATSAPP_TEMPLATE } from '@/lib/constants'

interface WhatsAppButtonProps {
  /** Phone number, already obfuscated server-side. Never the raw digits. */
  obfuscatedPhone: string
  jobTitle: string
}

/**
 * Renders no href, no "wa.me", and no digits anywhere in the markup.
 * The real WhatsApp URL is built only at the moment of a real click,
 * entirely in memory, then handed to window.open.
 */
export function WhatsAppButton({ obfuscatedPhone, jobTitle }: WhatsAppButtonProps) {
  function handleApply() {
    const phone = deobfuscatePhone(obfuscatedPhone)
    const message = encodeURIComponent(WHATSAPP_TEMPLATE(jobTitle))
    const url = `https://wa.me/${phone}?text=${message}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <button type="button" onClick={handleApply} className="job-card__apply">
      <span>تقديم عبر واتساب</span>
      <span aria-hidden="true" className="job-card__apply-icon">↗</span>
    </button>
  )
}
