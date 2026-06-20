'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@/lib/supabase/client'
import { IRAQI_PROVINCES, JOB_SPECIALTIES } from '@/lib/constants'
import { normalizeIraqiPhone, sanitizeText } from '@/lib/validation'
import type { ContractType } from '@/types/job'

interface FormState {
  job_title: string
  specialty: string
  city: string
  address: string
  phone_number: string
  job_type: ContractType
  salary: string
  details: string
}

const INITIAL_STATE: FormState = {
  job_title: '',
  specialty: JOB_SPECIALTIES[0],
  city: IRAQI_PROVINCES[0],
  address: '',
  phone_number: '',
  job_type: 'freelance',
  salary: '',
  details: '',
}

type FormErrors = Partial<Record<keyof FormState, string>>

export function JobForm() {
  const router = useRouter()
  const [form, setForm] = useState<FormState>(INITIAL_STATE)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function validate(): boolean {
    const nextErrors: FormErrors = {}

    if (form.job_title.trim().length < 3) {
      nextErrors.job_title = 'عنوان الوظيفة قصير جداً'
    }
    if (form.address.trim().length < 5) {
      nextErrors.address = 'يرجى إدخال عنوان تفصيلي'
    }
    if (!normalizeIraqiPhone(form.phone_number)) {
      nextErrors.phone_number = 'رقم واتساب غير صالح. مثال: 07712345678 أو +9647712345678'
    }
    if (form.job_type === 'permanent') {
      const salaryNumber = Number(form.salary)
      if (!form.salary || Number.isNaN(salaryNumber) || salaryNumber <= 0) {
        nextErrors.salary = 'يرجى إدخال راتب صحيح'
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitError(null)

    if (!validate()) return

    const normalizedPhone = normalizeIraqiPhone(form.phone_number)
    if (!normalizedPhone) return

    setSubmitting(true)

    const supabase = createBrowserClient()
    const { error } = await supabase.from('jobs').insert({
      job_title: sanitizeText(form.job_title, 120),
      specialty: form.specialty,
      city: form.city,
      address: sanitizeText(form.address, 250),
      phone_number: normalizedPhone,
      job_type: form.job_type,
      salary: form.job_type === 'permanent' ? Number(form.salary) : null,
      details: form.details ? sanitizeText(form.details, 600) : null,
    })

    setSubmitting(false)

    if (error) {
      setSubmitError('حدث خطأ أثناء نشر الفرصة. يرجى المحاولة مرة أخرى.')
      return
    }

    router.push('/jobs')
  }

  return (
    <form onSubmit={handleSubmit} className="job-form" noValidate>
      <div className="job-form__field">
        <label htmlFor="job_title">عنوان الوظيفة</label>
        <input
          id="job_title"
          type="text"
          value={form.job_title}
          onChange={(e) => update('job_title', e.target.value)}
          placeholder="مثال: مصمم جرافيك لحملة إعلانية"
        />
        {errors.job_title && <span className="job-form__error">{errors.job_title}</span>}
      </div>

      <div className="job-form__row">
        <div className="job-form__field">
          <label htmlFor="specialty">التخصص</label>
          <select id="specialty" value={form.specialty} onChange={(e) => update('specialty', e.target.value)}>
            {JOB_SPECIALTIES.map((specialty) => (
              <option key={specialty} value={specialty}>
                {specialty}
              </option>
            ))}
          </select>
        </div>

        <div className="job-form__field">
          <label htmlFor="city">المحافظة</label>
          <select id="city" value={form.city} onChange={(e) => update('city', e.target.value)}>
            {IRAQI_PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="job-form__field">
        <label htmlFor="address">العنوان التفصيلي</label>
        <input
          id="address"
          type="text"
          value={form.address}
          onChange={(e) => update('address', e.target.value)}
          placeholder="المنطقة، أقرب نقطة دالة"
        />
        {errors.address && <span className="job-form__error">{errors.address}</span>}
      </div>

      <div className="job-form__field">
        <label htmlFor="phone_number">رقم واتساب</label>
        <input
          id="phone_number"
          type="tel"
          inputMode="numeric"
          value={form.phone_number}
          onChange={(e) => update('phone_number', e.target.value.replace(/[^\d+]/g, ''))}
          placeholder="07XXXXXXXXX"
        />
        {errors.phone_number && <span className="job-form__error">{errors.phone_number}</span>}
      </div>

      <div className="job-form__field">
        <span className="job-form__label-static">نوع العقد</span>
        <div className="job-form__toggle" role="radiogroup" aria-label="نوع العقد">
          <button
            type="button"
            role="radio"
            aria-checked={form.job_type === 'freelance'}
            className={`job-form__toggle-option ${form.job_type === 'freelance' ? 'is-active' : ''}`}
            onClick={() => update('job_type', 'freelance')}
          >
            فريلانس
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={form.job_type === 'permanent'}
            className={`job-form__toggle-option ${form.job_type === 'permanent' ? 'is-active' : ''}`}
            onClick={() => update('job_type', 'permanent')}
          >
            دائم
          </button>
        </div>
      </div>

      {form.job_type === 'permanent' && (
        <div className="job-form__field">
          <label htmlFor="salary">الراتب (دينار عراقي)</label>
          <input
            id="salary"
            type="number"
            min="0"
            value={form.salary}
            onChange={(e) => update('salary', e.target.value)}
            placeholder="مثال: 700000"
          />
          {errors.salary && <span className="job-form__error">{errors.salary}</span>}
        </div>
      )}

      <div className="job-form__field">
        <label htmlFor="details">تفاصيل إضافية (اختياري)</label>
        <textarea
          id="details"
          value={form.details}
          onChange={(e) => update('details', e.target.value)}
          rows={4}
          placeholder="مهارات مطلوبة، مدة العمل، أي ملاحظات أخرى"
        />
      </div>

      {submitError && <p className="job-form__submit-error">{submitError}</p>}

      <button type="submit" className="job-form__submit" disabled={submitting}>
        {submitting ? 'جارٍ النشر...' : 'نشر الآن'}
      </button>
    </form>
  )
}
