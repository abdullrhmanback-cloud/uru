export type ContractType = 'freelance' | 'permanent'

export interface Job {
  id: string
  created_at: string
  job_title: string
  specialty: string
  city: string
  address: string
  /**
   * Stored in normalized international format without a leading "+",
   * e.g. "9647712345678". This is exactly the format wa.me expects.
   * On the client this field arrives obfuscated (see lib/obfuscate.ts)
   * and must be decoded before use.
   */
  phone_number: string
  job_type: ContractType
  salary: number | null
  details: string | null
}
