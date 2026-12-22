import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PublicPlansPage from '../PublicPlansPage'
import type { PlanSummary, PublicPlanList, PublicPlanSummary } from '../types'

const auth = vi.hoisted(() => ({ isLogin: false, isAuthLoading: false }))

vi.mock('../../contexts/LanguageContext', () => ({
  useLanguage: () => ({ currentLanguage: 'en' }),
}))
vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => auth,
}))
vi.mock('../components/PlanSectionHeader', () => ({
  default: ({
    children,
    buttonText,
    onButtonClick,
  }: {
    children: React.ReactNode
    buttonText?: string
    onButtonClick?: () => void
  }) => (
    <div>
      {children}
      {buttonText && (
        <button type="button" onClick={onButtonClick}>
          {buttonText}
        </button>
      )}
    </div>
  ),
}))
vi.mock('../../components/shared/Icon', () => ({
  default: ({ name }: { name: string }) => <span data-icon={name} />,
}))
vi.mock('../../components/shared/Input', () => ({
  default: ({
    label,
    value,
    onInput,
  }: {
    label: string
    value?: string
    onInput?: (e: React.FormEvent<HTMLInputElement>) => void
  }) => <input aria-label={label} value={value} onInput={onInput} onChange={() => {}} />,
}))
vi.mock('../../components/shared/Select', () => ({
  default: ({
    children,
    label,
    value,
    onChange,
  }: {
    children: React.ReactNode
    label: string
    value?: string
    onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void
  }) => (
    <select aria-label={label} value={value} onChange={onChange}>
      {children}
    </select>
  ),
}))
vi.mock('../../components/shared/Option', () => ({
  default: ({ children, value }: { children: React.ReactNode; value?: string }) => (
    <option value={value}>{children}</option>
  ),
}))
vi.mock('../../components/shared/Pagination', () => ({
  default: ({ currentPage, totalPages }: { currentPage: number; totalPages: number }) => (
    <div>{`page ${currentPage} of ${totalPages}`}</div>
  ),
}))
vi.mock('../components/ViewToggle', () => ({
  default: ({
    value,
    onChange,
  }: {
    value: 'card' | 'list'
    onChange: (value: 'card' | 'list') => void
  }) => (
    <>
      <button
        aria-label="Card view"
        aria-pressed={value === 'card'}
        onClick={() => onChange('card')}
      />
      <button
        aria-label="List view"
        aria-pressed={value === 'list'}
        onClick={() => onChange('list')}
      />
    </>
  ),
}))

const longDescription = `<h1>Title</h1><p>**${'a'.repeat(150)}**</p>`

const basePlan: PublicPlanSummary = {
  id: 'p1',
  name: 'Flood plan',
  description: longDescription,
  project_count: 5,
  apps: ['tasking-manager', 'fair'],
  group_id: 'g1',
  group_name: 'OSM Argentina',
  group_slug: null,
  owner_name: null,
  owner_slug: null,
  cover_image_url: null,
  cover_project: null,
  created_at: '2026-01-01T00:00:00Z',
}

function list(overrides: Partial<PublicPlanList> = {}): PublicPlanList {
  return {
    items: [basePlan],
    total: 1,
    page: 1,
    page_size: 20,
    organizations: [{ group_id: 'g1', group_name: 'OSM Argentina' }],
    ...overrides,
  }
}

function renderPage(url: string, body: PublicPlanList) {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => body })
  vi.stubGlobal('fetch', fetchMock)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <PublicPlansPage />
      </MemoryRouter>
    </QueryClientProvider>
  )
  return fetchMock
}

describe('PublicPlansPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders title link, plain-text truncated description, creator and count', async () => {
    renderPage('/en/plan', list())

    const link = await screen.findByRole('link', { name: 'Flood plan' })
    expect(link.getAttribute('href')).toBe('/en/plan/p1')
    expect(screen.getByText(`Title ${'a'.repeat(114)}...`)).toBeTruthy()
    expect(screen.queryByText('Tasking Manager', { exact: false })).toBeNull()
    expect(screen.getByText('Created by')).toBeTruthy()
    expect(screen.getAllByText('OSM Argentina').length).toBeGreaterThan(0)
    expect(screen.getByText('5')).toBeTruthy()
    expect(screen.getByText('1 public plan')).toBeTruthy()
  })

  it('reads q and page from the URL', async () => {
    const fetchMock = renderPage('/en/plan?q=flood&page=3', list({ total: 60, page: 3 }))

    await screen.findByText('page 3 of 5')
    const url = new URL(fetchMock.mock.calls[0]?.[0], 'http://localhost')
    expect(url.searchParams.get('search')).toBe('flood')
    expect(url.searchParams.get('page')).toBe('3')
  })

  it('narrows the visible rows by name or creator as the user types', async () => {
    renderPage(
      '/en/plan',
      list({
        items: [
          { ...basePlan, id: 'p1', name: 'Flood plan', group_name: 'OSM Argentina' },
          {
            ...basePlan,
            id: 'p2',
            name: 'Schools map',
            group_name: null,
            owner_name: 'Ana Perez',
            owner_slug: null,
          },
        ],
        total: 2,
      })
    )
    await screen.findByRole('link', { name: 'Flood plan' })
    const input = screen.getByLabelText('Search')

    fireEvent.input(input, { target: { value: 'ana' } })
    expect(screen.queryByRole('link', { name: 'Flood plan' })).toBeNull()
    expect(screen.getAllByRole('link', { name: 'Schools map' }).length).toBeGreaterThan(0)

    fireEvent.input(input, { target: { value: 'argentina' } })
    expect(screen.getAllByRole('link', { name: 'Flood plan' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('link', { name: 'Schools map' })).toBeNull()
  })

  it('falls back to page 1 for an invalid page param', async () => {
    const fetchMock = renderPage('/en/plan?page=abc', list())

    await screen.findByRole('link', { name: 'Flood plan' })
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    const url = new URL(fetchMock.mock.calls[0]?.[0], 'http://localhost')
    expect(url.searchParams.get('page')).toBe('1')
  })

  it('shows the empty state when there are no plans', async () => {
    renderPage('/en/plan', list({ items: [], total: 0, organizations: [] }))

    expect(await screen.findByText('There are no public plans to show.')).toBeTruthy()
  })

  it('shows the error message when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={['/en/plan']}>
          <PublicPlansPage />
        </MemoryRouter>
      </QueryClientProvider>
    )

    expect(
      await screen.findByText(
        'Something went wrong while loading public plans.',
        {},
        { timeout: 5000 }
      )
    ).toBeTruthy()
  })
  it('falls back to the owner name when the plan has no organization', async () => {
    renderPage(
      '/en/plan',
      list({ items: [{ ...basePlan, group_id: null, group_name: null, owner_name: 'andre' }] })
    )

    expect(await screen.findByText('andre')).toBeTruthy()
  })

  it('links the creator to their public profile only when they have one', async () => {
    renderPage(
      '/en/plan',
      list({
        items: [
          {
            ...basePlan,
            id: 'a',
            name: 'A',
            group_name: null,
            owner_name: 'Ana',
            owner_slug: 'ana',
          },
          {
            ...basePlan,
            id: 'b',
            name: 'B',
            group_name: null,
            owner_name: 'Bob',
            owner_slug: null,
          },
          {
            ...basePlan,
            id: 'c',
            name: 'C',
            group_name: 'Red Cross',
            owner_name: 'Cy',
            owner_slug: 'cy',
          },
        ],
        total: 3,
      })
    )

    const links = await screen.findAllByRole('link', { name: 'Ana' })
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      links.map(() => '/en/people/ana')
    )
    expect(screen.queryAllByRole('link', { name: 'Bob' })).toHaveLength(0)
    expect(screen.getAllByText('Bob').length).toBeGreaterThan(0)
    expect(screen.queryAllByRole('link', { name: 'Red Cross' })).toHaveLength(0)
    expect(screen.queryAllByRole('link', { name: 'Cy' })).toHaveLength(0)
  })

  it('links the organization to its public profile when it has a slug', async () => {
    renderPage(
      '/en/plan',
      list({
        items: [
          {
            ...basePlan,
            group_name: 'Red Cross',
            group_slug: 'red-cross',
            owner_name: 'Cy',
            owner_slug: 'cy',
          },
        ],
      })
    )

    const links = await screen.findAllByRole('link', { name: 'Red Cross' })
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      links.map(() => '/en/org/red-cross')
    )
  })

  it('keeps the description on a single line', async () => {
    renderPage('/en/plan', list())

    const description = await screen.findByText(`Title ${'a'.repeat(114)}...`)
    expect(description.className).toContain('truncate')
  })

  it('switches between list and card views from the URL view param', async () => {
    renderPage('/en/plan?view=card', list())

    const cardButton = await screen.findByRole('button', { name: 'Card view' })
    expect(cardButton.getAttribute('aria-pressed')).toBe('true')
    expect(await screen.findByText('Showing 1 of 1 plans')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'List view' }))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'List view' }).getAttribute('aria-pressed')).toBe(
        'true'
      )
    )
  })

  it('renders the plan cover image and a gray placeholder when there is none', async () => {
    renderPage(
      '/en/plan?view=card',
      list({
        items: [
          { ...basePlan, id: 'a', name: 'With cover', cover_image_url: '/img/a.png' },
          { ...basePlan, id: 'b', name: 'No cover' },
        ],
        total: 2,
      })
    )

    await screen.findAllByText('With cover')
    expect(document.querySelector('img[src="/img/a.png"]')).toBeTruthy()
    expect(document.querySelectorAll('.bg-hot-gray-300').length).toBe(1)
  })
  it('clamps long titles to two lines on mobile and one from md', async () => {
    renderPage('/en/plan', list())

    const link = await screen.findByRole('link', { name: 'Flood plan' })
    expect(link.className).toContain('line-clamp-2')
    expect(link.className).toContain('md:truncate')
  })

  it('falls back to the project map when the plan image fails to load', async () => {
    renderPage(
      '/en/plan?view=card',
      list({
        items: [
          {
            ...basePlan,
            cover_image_url: '/img/broken.png',
            cover_project: { app: 'open-aerial-map', data: { thumbnail: '/img/map.png' } },
          },
        ],
      })
    )

    await screen.findAllByText('Flood plan')
    const image = document.querySelector('img[src="/img/broken.png"]') as HTMLImageElement
    fireEvent.error(image)

    await waitFor(() => expect(document.querySelector('img[src="/img/map.png"]')).toBeTruthy())
    fireEvent.error(document.querySelector('img[src="/img/map.png"]') as HTMLImageElement)
    await waitFor(() => expect(document.querySelectorAll('.bg-hot-gray-300').length).toBe(1))
  })
})

const myPlans: PlanSummary[] = [
  { id: 'm1', name: 'River survey', project_count: 2, apps: ['fair'] },
  { id: 'm2', name: 'School roads', project_count: 1, apps: [] },
]

function CurrentUrl() {
  const { pathname, search } = useLocation()
  return <span data-testid="url">{`${pathname}${search}`}</span>
}

function renderWithMine(url: string, mine: { ok: boolean; body?: PlanSummary[] }) {
  const fetchMock = vi.fn(async (requestUrl: string) =>
    requestUrl === '/api/plans'
      ? { ok: mine.ok, status: mine.ok ? 200 : 500, json: async () => mine.body }
      : { ok: true, status: 200, json: async () => list() }
  )
  vi.stubGlobal('fetch', fetchMock)
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[url]}>
        <PublicPlansPage />
        <CurrentUrl />
      </MemoryRouter>
    </QueryClientProvider>
  )
  return () => fetchMock.mock.calls.map(([requestUrl]) => requestUrl)
}

const filterSelect = () => screen.getByLabelText<HTMLSelectElement>('Filter')
const selectedFilter = () => filterSelect().selectedOptions[0]?.textContent

const currentUrl = () => new URL(screen.getByTestId('url').textContent ?? '', 'http://localhost')

describe('PublicPlansPage my plans filter', () => {
  beforeEach(() => {
    auth.isLogin = true
    auth.isAuthLoading = false
  })
  afterEach(() => {
    auth.isLogin = false
    auth.isAuthLoading = false
    vi.unstubAllGlobals()
  })

  it('lists only my plans with the intro and my total, without creator or pagination', async () => {
    const requests = renderWithMine('/en/plan?filter=mine&page=3', { ok: true, body: myPlans })

    const link = await screen.findByRole('link', { name: 'River survey' })
    expect(link.getAttribute('href')).toBe('/en/plan/m1')
    expect(screen.getByRole('link', { name: 'School roads' })).toBeTruthy()
    expect(screen.queryByText('Created by')).toBeNull()
    expect(screen.getByText(/Open plans published by/)).toBeTruthy()
    expect(screen.getByText('2 plans')).toBeTruthy()
    expect(screen.queryByText(/\d+ public plans?$/)).toBeNull()
    expect(screen.queryByText(/^page /)).toBeNull()
    expect(requests()).toEqual(['/api/plans'])
  })

  it('does not request my plans on the public filter', async () => {
    const requests = renderWithMine('/en/plan?filter=other', { ok: true, body: myPlans })

    await screen.findByRole('link', { name: 'Flood plan' })
    expect(requests()).toEqual(['/api/plans/public?page=1&page_size=12'])
  })

  it('switches filter keeping q and view and dropping page', async () => {
    renderWithMine('/en/plan?q=river&view=card&page=2', { ok: true, body: myPlans })

    expect(selectedFilter()).toBe('Public plans')
    fireEvent.change(filterSelect(), { target: { value: 'mine' } })
    await screen.findAllByText('River survey')
    expect(Object.fromEntries(currentUrl().searchParams)).toEqual({
      q: 'river',
      view: 'card',
      filter: 'mine',
    })
    expect(selectedFilter()).toBe('My plans')

    fireEvent.change(filterSelect(), { target: { value: 'public' } })
    expect(Object.fromEntries(currentUrl().searchParams)).toEqual({ q: 'river', view: 'card' })
  })

  it('shows My plans in the dropdown when the URL has filter=mine', async () => {
    renderWithMine('/en/plan?filter=mine', { ok: true, body: myPlans })

    await screen.findByRole('link', { name: 'River survey' })
    expect(selectedFilter()).toBe('My plans')
  })

  it('searches my plans by name at once and stores q in the URL', async () => {
    const requests = renderWithMine('/en/plan?filter=mine', { ok: true, body: myPlans })
    await screen.findByRole('link', { name: 'River survey' })

    fireEvent.input(screen.getByLabelText('Search'), { target: { value: 'school' } })
    expect(screen.queryByRole('link', { name: 'River survey' })).toBeNull()
    expect(screen.getByRole('link', { name: 'School roads' })).toBeTruthy()

    await waitFor(() => expect(currentUrl().searchParams.get('q')).toBe('school'))
    expect(requests()).toEqual(['/api/plans'])
  })

  it('keeps the count line without a number while loading and on error', async () => {
    const countLine = () => screen.getByText(/Open plans published by/).nextElementSibling
    renderWithMine('/en/plan?filter=mine', { ok: false })
    expect(countLine()?.textContent).toBe('\u00A0')

    await screen.findByText('Something went wrong while loading your plans.', {}, { timeout: 5000 })
    expect(countLine()?.textContent).toBe('\u00A0')
  })

  it('shows the empty and error states of my plans', async () => {
    renderWithMine('/en/plan?filter=mine', { ok: true, body: [] })
    expect(await screen.findByText('You have no plans to show.')).toBeTruthy()
    cleanup()

    renderWithMine('/en/plan?filter=mine', { ok: false })
    expect(
      await screen.findByText(
        'Something went wrong while loading your plans.',
        {},
        { timeout: 5000 }
      )
    ).toBeTruthy()
  })

  it('shows public plans and no signed-in controls to visitors', async () => {
    auth.isLogin = false
    const requests = renderWithMine('/en/plan?filter=mine', { ok: true, body: myPlans })

    await screen.findByRole('link', { name: 'Flood plan' })
    expect(screen.queryByLabelText('Filter')).toBeNull()
    expect(screen.queryByRole('button', { name: 'New Plan' })).toBeNull()
    expect(requests()).not.toContain('/api/plans')
  })

  it('waits with a spinner while the session is loading', () => {
    auth.isLogin = false
    auth.isAuthLoading = true
    const requests = renderWithMine('/en/plan?filter=mine', { ok: true, body: myPlans })

    expect(screen.getByRole('status').className).toContain('animate-spin')
    expect(requests()).toEqual([])
  })

  it('opens the new plan page from the header button', () => {
    renderWithMine('/en/plan', { ok: true, body: myPlans })

    fireEvent.click(screen.getByRole('button', { name: 'New Plan' }))
    expect(currentUrl().pathname).toBe('/en/plan/new')
  })
})
