import Link from 'next/link'
import { ThemeToggle } from '@/components/theme-toggle'
import { JobForm } from '@/components/job-form'

export default function PostJobPage() {
  return (
    <main className="post-job">
      <div className="post-job__top">
        <Link href="/" className="post-job__back">
          URU
        </Link>
        <ThemeToggle />
      </div>

      <div className="post-job__intro">
        <h1>نشر فرصة عمل جديدة</h1>
        <p>عبّئ البيانات أدناه، وسيتمكن المبدعون من التواصل معك مباشرة عبر واتساب.</p>
      </div>

      <JobForm />
    </main>
  )
}
