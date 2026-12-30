import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import Resources from '@/app/(site)/resources/page'
import * as resources from '@/lib/resources'

vi.mock('next-mdx-remote/rsc', () => ({MDXRemote: ({source}:{source:string}) => <p>{source}</p>}))

it.each([0,1,2])('renders only the %i published readers and slips in server HTML', count => {
  const books = resources.guides().map((book,i) => ({...book,comingSoon:i < count ? undefined : true}))
  vi.spyOn(resources,'guides').mockReturnValueOnce(books)
  const doc = new DOMParser().parseFromString(renderToStaticMarkup(<Resources/>),'text/html')
  expect(doc.querySelectorAll('.bk-book')).toHaveLength(2)
  expect(doc.querySelectorAll('form[action="/api/download"]')).toHaveLength(count)
  expect(doc.querySelectorAll('.bk-credit b')).toHaveLength(2-count)
  for (const book of books) {
    const article = doc.getElementById(book.slug)!.closest('article')!
    expect(article.textContent).toContain(book.title)
    if (book.comingSoon) {
      expect(article.textContent).toContain('Coming soon')
      expect(article.querySelector('a,button,form,input,.bk-page')).toBeNull()
      expect(article.textContent).not.toContain(book.pages[0])
    } else {
      expect(article.querySelector('a')?.hash).toBe('#'+book.slug)
      expect(article.textContent).toContain(book.pages[0])
      expect(article.querySelector('input[name="website"]')).toBeTruthy()
    }
  }
})
