import { notFound } from 'next/navigation'

// With two root layouts there is no single layout for a global 404, so unmatched addresses land here.
export default function Missing() {
  notFound()
}
