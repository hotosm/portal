import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { expect, it } from 'vitest'
import PublicPlansRedirect from '../PublicPlansRedirect'

function CurrentUrl() {
  const { pathname, search } = useLocation()
  return <p>{`${pathname}${search}`}</p>
}

it('redirects to the plans page keeping the locale and query params', () => {
  render(
    <MemoryRouter initialEntries={['/es/plan/public?q=flood&view=card']}>
      <Routes>
        <Route path="/:locale/plan" element={<CurrentUrl />} />
        <Route path="/:locale/plan/public" element={<PublicPlansRedirect />} />
      </Routes>
    </MemoryRouter>
  )

  expect(screen.getByText('/es/plan?q=flood&view=card')).toBeTruthy()
})
