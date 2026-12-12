import { ButtonLink } from '@/components/ui/ButtonLink'
import { Container } from '@/components/ui/Container'

export default function NotFound() {
  return (
    <Container className="py-28 text-center sm:py-36">
      <p className="text-sm font-semibold text-brand-600">404</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Page not found</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-slate-600">
        Sorry, we couldn’t find the page you’re looking for.
      </p>
      <div className="mt-10 flex justify-center">
        <ButtonLink href="/">Back to home</ButtonLink>
      </div>
    </Container>
  )
}
