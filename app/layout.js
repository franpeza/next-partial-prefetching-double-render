import Link from 'next/link'

export const metadata = { title: { template: '%s | Shop', default: 'Shop' } }

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          {['tools', 'garden', 'kitchen', 'bath'].map((c) => (
            <Link key={c} href={`/shop/${c}`}>
              {c}
            </Link>
          ))}
        </nav>
        <main>{children}</main>
      </body>
    </html>
  )
}
