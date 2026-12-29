import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import SignIn from '../../src/pages/SignIn'
import SignUp from '../../src/pages/SignUp'
import { supabase } from '../../src/supabaseClient'

const navigate = vi.hoisted(() => vi.fn())
vi.mock('react-router-dom', async (original) => ({ ...(await original()), useNavigate: () => navigate }))
vi.mock('../../src/components/KleosOrb', () => ({ default: ({ state }) => <div data-testid="orb">{state}</div> }))
vi.mock('../../src/supabaseClient', () => ({
  supabase: { auth: { signInWithPassword: vi.fn(), signUp: vi.fn() } },
}))

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.clearAllMocks()
})

const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const submit = async (name) => {
  fireEvent.click(screen.getByRole('button', { name }))
  await act(() => vi.runAllTimersAsync())
}

test('sign in opens the dashboard and never logs the session', async () => {
  const log = vi.spyOn(console, 'log')
  supabase.auth.signInWithPassword.mockResolvedValue({ data: { session: 'secret' }, error: null })
  render(<MemoryRouter><SignIn /></MemoryRouter>)
  type('Email', 'ada@example.com')
  type('Password', 'pass1234')
  await submit('Sign in')
  expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({ email: 'ada@example.com', password: 'pass1234' })
  expect(navigate).toHaveBeenCalledWith('/dashboard')
  expect(log).not.toHaveBeenCalled()
})

test('sign up sends the name, then opens sign in', async () => {
  supabase.auth.signUp.mockResolvedValue({ data: {}, error: null })
  render(<MemoryRouter><SignUp /></MemoryRouter>)
  type('Name', 'Ada')
  type('Email', 'ada@example.com')
  type('Password', 'pass1234')
  await submit('Create account')
  expect(supabase.auth.signUp.mock.calls[0][0].options.data).toEqual({ name: 'Ada' })
  expect(navigate).toHaveBeenCalledWith('/signin')
})

test.each([
  [SignIn, 'signInWithPassword', 'Sign in'],
  [SignUp, 'signUp', 'Create account'],
])('shows the reason when it fails (%#)', async (Page, method, button) => {
  supabase.auth[method].mockResolvedValue({ data: null, error: { message: 'Not allowed' } })
  render(<MemoryRouter><Page /></MemoryRouter>)
  fireEvent.submit(screen.getByRole('button', { name: button }).closest('form'))
  await act(() => vi.runAllTimersAsync())
  screen.getByText('Not allowed')
  expect(screen.getByTestId('orb').textContent).toBe('idle')
  expect(navigate).not.toHaveBeenCalled()
})
