import { Suspense } from 'react'
import Link from 'next/link'
import { cookies } from 'next/headers'

async function getProducts(category) {
  'use cache'
  return Array.from({ length: 100 }, (_, i) => ({
    id: `${category}-${i}`,
    name: `REPRO_MARKER product ${i} in ${category} with a descriptive name`,
    price: i * 3.17 + 5,
  }))
}

async function Products({ params }) {
  const { category } = await params
  const currency = (await cookies()).get('currency')?.value ?? 'EUR'
  const products = await getProducts(category)
  return (
    <>
      <h1>{category}</h1>
      <ul>
        {products.map((p) => (
          <li key={p.id}>
            <Link href={`/shop/${category}/${p.id}`}>{p.name}</Link>{' '}
            {p.price.toFixed(2)} {currency}
          </li>
        ))}
      </ul>
    </>
  )
}

export default function Page({ params }) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Products params={params} />
    </Suspense>
  )
}
