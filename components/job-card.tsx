import { WhatsAppButton } from './whatsapp-button'
import type { Job } from '@/types/job'

interface JobCardProps {
  job: Job
  isArchived: boolean
}

export function JobCard({ job, isArchived }: JobCardProps) {
  return (
    <article className={`job-card ${isArchived ? 'job-card--archived' : 'job-card--active'}`}>
      <div className="job-card__header">
        <span
          className={`job-card__badge ${
            isArchived ? 'job-card__badge--closed' : 'job-card__badge--open'
          }`}
        >
          {isArchived ? 'مغلق' : 'نشط'}
        </span>
        <span className="job-card__city">{job.city}</span>
      </div>

      <h3 className="job-card__title">{job.job_title}</h3>
      <p className="job-card__specialty">{job.specialty}</p>

      <dl className="job-card__meta">
        <div className="job-card__meta-row">
          <dt>نوع العقد</dt>
          <dd>{job.job_type === 'freelance' ? 'فريلانس' : 'دائم'}</dd>
        </div>
        {job.job_type === 'permanent' && job.salary != null && (
          <div className="job-card__meta-row">
            <dt>الراتب</dt>
            <dd>{job.salary.toLocaleString('ar-IQ')} د.ع</dd>
          </div>
        )}
        <div className="job-card__meta-row">
          <dt>العنوان</dt>
          <dd>{job.address}</dd>
        </div>
      </dl>

      {job.details && <p className="job-card__details">{job.details}</p>}

      {/*
        Crucial: for archived jobs the WhatsApp button is not rendered at
        all — it is removed from the DOM entirely, not just hidden with
        CSS, so there is no way to apply to a filled position.
      */}
      {!isArchived && <WhatsAppButton obfuscatedPhone={job.phone_number} jobTitle={job.job_title} />}
    </article>
  )
}
