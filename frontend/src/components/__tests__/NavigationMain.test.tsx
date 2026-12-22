import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import NavigationMain from '../NavigationMain'

const auth = vi.hoisted(() => ({ isLogin: true }))

vi.mock('../../contexts/AuthContext', () => ({ useAuth: () => auth }))
vi.mock('../../contexts/LanguageContext', () => ({
  useLanguage: () => ({ currentLanguage: 'en' }),
}))

vi.mock('../shared/Button', () => ({
  default: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <button type="button" className={className}>
      {children}
    </button>
  ),
}))
vi.mock('../shared/Dropdown', () => ({
  default: ({
    children,
    onSelect,
  }: {
    children: React.ReactNode
    onSelect: (event: CustomEvent) => void
  }) => (
    <div
      onClickCapture={(event) => {
        const value = (event.target as HTMLElement).dataset.value
        if (value) {
          onSelect(new CustomEvent('wa-select', { detail: { item: { value } } }))
        }
      }}
    >
      {children}
    </div>
  ),
}))
vi.mock('../shared/DropdownItem', () => ({
  default: ({
    children,
    value,
    'aria-current': current,
  }: {
    children: React.ReactNode
    value?: string
    'aria-current'?: 'page'
  }) => (
    <button type="button" data-value={value} aria-current={current}>
      {children}
    </button>
  ),
}))

function CurrentPath() {
  return <p data-testid="path">{useLocation().pathname}</p>
}

function renderMenu(path: string, props: React.ComponentProps<typeof NavigationMain> = {}) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <NavigationMain {...props} />
      <CurrentPath />
    </MemoryRouter>
  )
}

const linkNames = () => screen.getAllByRole('link').map((link) => link.textContent)

describe('NavigationMain', () => {
  beforeEach(() => {
    auth.isLogin = true
  })

  it.each(['bar', 'drawer'] as const)(
    'shows visitors only Plans and Marketplace in the %s layout',
    (layout) => {
      auth.isLogin = false
      renderMenu('/en', { layout })

      expect(linkNames()).toEqual(['Plans', 'Marketplace'])
      expect(screen.queryByText('Tools')).toBeNull()
    }
  )

  it('navigates to the tool picked in the dropdown', () => {
    renderMenu('/en/plan')

    fireEvent.click(screen.getByText('Field'))
    expect(screen.getByTestId('path').textContent).toBe('/en/field')
  })

  it('highlights Tools and the current tool only on a tool page', () => {
    renderMenu('/en/mapping')

    expect(screen.getByText('Tools').className).toContain('font-bold')
    expect(screen.getByText('Mapping').getAttribute('aria-current')).toBe('page')
    expect(screen.getByText('Imagery').getAttribute('aria-current')).toBeNull()
  })

  it('does not highlight Tools on other pages', () => {
    renderMenu('/en/plan')

    expect(screen.getByText('Tools').className).not.toContain('font-bold')
  })

  it('lists the tools under a plain title in the drawer and closes on click', () => {
    const onLinkClick = vi.fn()
    renderMenu('/en/plan', { layout: 'drawer', onLinkClick })

    expect(linkNames()).toEqual(['Imagery', 'Mapping', 'Field', 'Data', 'Plans', 'Marketplace'])
    fireEvent.click(screen.getByText('Tools'))
    expect(onLinkClick).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('link', { name: 'Field' }))
    expect(onLinkClick).toHaveBeenCalledOnce()
  })
})
