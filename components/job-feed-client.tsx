'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ThemeToggle } from './theme-toggle'
import { JobCard } from './job-card'
import { IRAQI_PROVINCES } from '@/lib/constants'
import type { Job } from '@/types/job'

const ALL_CITIES = 'الكل'

interface JobFeedClientProps {
  activeJobs: Job[]
  archivedJobs: Job[]
  fetchError: boolean
}

export function JobFeedClient({ activeJobs, archivedJobs, fetchError }: JobFeedClientProps) {
  const [query, setQuery] = useState('')
  const [city, setCity] = useState(ALL_CITIES)

  function filterJobs(jobs: Job[]) {
    const trimmedQuery = query.trim()
    return jobs.filter((job) => {
      const matchesQuery =
        trimmedQuery.length === 0 ||
        job.job_title.includes(trimmedQuery) ||
        job.specialty.includes(trimmedQuery)
      const matchesCity = city === ALL_CITIES || job.city === city
      return matchesQuery && matchesCity
    })
  }

  const filteredActive = useMemo(() => filterJobs(activeJobs), [activeJobs, query, city])
  const filteredArchived = useMemo(() => filterJobs(archivedJobs), [archivedJobs, query, city])

  return (
    <main className="feed">
      <div className="feed__top">
        <Link href="/" className="feed__back">
          URU
        </Link>
        <ThemeToggle />
      </div>

      <div className="feed__filters">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن وظيفة أو تخصص..."
          className="feed__search"
          aria-label="بحث"
        />
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="feed__city-select"
          aria-label="تصفية حسب المحافظة"
        >
          <option value={ALL_CITIES}>كل المحافظات</option>
          {IRAQI_PROVINCES.map((province) => (
            <option key={province} value={province}>
              {province}
            </option>
          ))}
        </select>
      </div>

      {fetchError && (
        <p className="feed__error">تعذّر تحميل الفرص حالياً. حاول تحديث الصفحة بعد قليل.</p>
      )}

      <section className="feed__section">
        <h2 className="feed__section-title">أحدث الفرص</h2>
        {filteredActive.length === 0 ? (
          <p className="feed__empty">لا توجد فرص نشطة مطابقة الآن.</p>
        ) : (
          <div className="feed__grid">
            {filteredActive.map((job) => (
              <JobCard key={job.id} job={job} isArchived={false} />
            ))}
          </div>
        )}
      </section>

      <section className="feed__section feed__section--archive">
        <h2 className="feed__section-title">الوظائف القديمة</h2>
        {filteredArchived.length === 0 ? (
          <p className="feed__empty">لا توجد وظائف في الأرشيف حالياً.</p>
        ) : (
          <div className="feed__grid">
            {filteredArchived.map((job) => (
              <JobCard key={job.id} job={job} isArchived={true} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
