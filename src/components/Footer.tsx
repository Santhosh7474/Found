import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Logo } from './ui'

export function Footer() {
  const cols = [
    {
      title: 'Platform',
      links: [
        ['Home', '/'],
        ['Explore items', '/explore'],
        ['Report an item', '/report'],
        ['How it works', '/how-it-works'],
      ],
    },
    {
      title: 'Your FOUND',
      links: [
        ['Dashboard', '/dashboard'],
        ['My reports', '/my-reports'],
        ['My claims', '/my-claims'],
        ['Notifications', '/notifications'],
      ],
    },
    {
      title: 'Company',
      links: [
        ['About', '/about'],
        ['Contact', '/contact'],
        ['Privacy', '/privacy'],
        ['Terms', '/terms'],
      ],
    },
  ]
  return (
    <footer className="relative mt-24 overflow-hidden bg-ink text-paper">
      <div className="container-x pb-10 pt-20">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Logo light />
            <p className="mt-6 max-w-sm font-display text-2xl font-semibold leading-snug tracking-[-0.03em] text-paper/90">
              Lost something? <span className="text-mint">Let’s bring it home.</span>
            </p>
            <Link to="/report" className="btn-orange mt-8">
              Report an Item <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {cols.map((c) => (
              <div key={c.title}>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/45">{c.title}</p>
                <ul className="mt-5 space-y-3">
                  {c.links.map(([l, to]) => (
                    <li key={to}>
                      <Link to={to} className="text-[15px] text-paper/80 transition hover:text-orange">
                        {l}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div aria-hidden className="pointer-events-none mt-20 select-none font-display text-[23vw] font-extrabold leading-[0.75] tracking-[-0.08em] text-paper/[0.06] lg:text-[19vw]">
          FOUND.
        </div>
        <div className="mt-8 flex flex-col gap-3 border-t border-paper/10 pt-6 text-[13px] text-paper/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} FOUND · Smart Campus Lost &amp; Found. Demonstration build.</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em]">One campus · Thousands of connections</p>
        </div>
      </div>
    </footer>
  )
}
