import { createServerClient } from '@/lib/supabase/server'
import { obfuscatePhone } from '@/lib/obfuscate'
import { JobFeedClient } from '@/components/job-feed-client'
import type { Job } from '@/types/job'

// Always serve a fresh feed — jobs move from active to archived purely
// based on created_at, so this page should never be statically cached.
export const revalidate = 0

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

export default async function JobsPage() {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .gte('created_at', new Date(Date.now() - THIRTY_DAYS_MS).toISOString())
    .order('created_at', { ascending: false })

  const jobs: Job[] = (data ?? []) as Job[]
  const fourteenDaysAgo = Date.now() - FOURTEEN_DAYS_MS

  const activeJobs = jobs.filter((job) => new Date(job.created_at).getTime() >= fourteenDaysAgo)
  const archivedJobs = jobs.filter((job) => new Date(job.created_at).getTime() < fourteenDaysAgo)

  // Phone numbers are obfuscated here, on the server, before this data is
  // ever serialized into the client bundle — the raw digits never leave
  // the server as plain text.
  const withObfuscatedPhones = (list: Job[]) =>
    list.map((job) => ({ ...job, phone_number: obfuscatePhone(job.phone_number) }))

  return (
    <JobFeedClient
      activeJobs={withObfuscatedPhones(activeJobs)}
      archivedJobs={withObfuscatedPhones(archivedJobs)}
      fetchError={Boolean(error)}
    />
  )
}
