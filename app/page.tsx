import Link from 'next/link'
import { ThemeToggle } from '@/components/theme-toggle'

export default function HomePage() {
  return (
    <main className="landing">
      <div className="landing__top">
        <span className="landing__mark">URU</span>
        <ThemeToggle />
      </div>

      <section className="landing__hero">
        <h1 className="landing__title">منصّة تربط المبدعين العراقيين بفرص حقيقية</h1>
        <p className="landing__subtitle">
          بدون تسجيل، بدون انتظار. تواصل مباشر عبر واتساب بين أصحاب الأعمال والمبدعين في كل
          المحافظات.
        </p>
      </section>

      <section className="landing__split">
        <Link href="/jobs" className="landing__card">
          <span className="landing__card-label">للمبدعين</span>
          <span className="landing__card-row">
            <span className="landing__card-title">تبحث عن عمل؟</span>
            <span className="landing__card-arrow" aria-hidden="true">
              ←
            </span>
          </span>
        </Link>

        <Link href="/post-job" className="landing__card">
          <span className="landing__card-label">لأصحاب الأعمال</span>
          <span className="landing__card-row">
            <span className="landing__card-title">تبحث عن مبدع؟</span>
            <span className="landing__card-arrow" aria-hidden="true">
              ←
            </span>
          </span>
        </Link>
      </section>

      <footer className="landing__footer">
        <span className="font-latin">Developed by Abdulrahman Falah</span>
      </footer>
    </main>
  )
}
