import { Suspense } from 'react'

async function Product({ params }) {
  const { id } = await params
  return <h1>{id}</h1>
}

export default function Page({ params }) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Product params={params} />
    </Suspense>
  )
}
