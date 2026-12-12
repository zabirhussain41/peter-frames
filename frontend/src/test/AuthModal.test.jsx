import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { authService } from '../services/authService'
import { AuthProvider } from '../context/AuthContext'
import { StoreProvider, useStore } from '../store/StoreProvider'
import AuthModal from '../components/overlays/AuthModal'

vi.mock('../services/authService', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    me: vi.fn(),
  },
}))

function OpenAccount() {
  const { setOverlay } = useStore()
  return <button onClick={() => setOverlay('account')}>Open account</button>
}

function renderAuthModal() {
  return render(
    <AuthProvider>
      <StoreProvider>
        <OpenAccount />
        <AuthModal />
      </StoreProvider>
    </AuthProvider>
  )
}

describe('Peter Frames account modal', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.clearAllMocks()
  })

  it('authenticates with the backend and stores the signed-in user', async () => {
    const user = userEvent.setup()
    authService.login.mockResolvedValue({
      data: { token: 'jwt-token', id: 7, username: 'alice', email: 'alice@example.com', role: 'USER' },
    })
    renderAuthModal()

    await user.click(screen.getByRole('button', { name: 'Open account' }))
    await user.type(screen.getByLabelText('Username'), 'alice')
    await user.type(screen.getByLabelText('Password'), 'secure-password')
    await user.click(screen.getAllByRole('button', { name: 'Sign in' }).at(-1))

    await waitFor(() => expect(authService.login).toHaveBeenCalledWith('alice', 'secure-password'))
    expect(sessionStorage.getItem('ecom_token')).toBe('jwt-token')
    await waitFor(() => expect(screen.queryByText('Welcome back')).not.toBeInTheDocument())
  })

  it('registers then signs in a new account', async () => {
    const user = userEvent.setup()
    authService.register.mockResolvedValue({ data: { message: 'Registration successful' } })
    authService.login.mockResolvedValue({
      data: { token: 'new-jwt', id: 8, username: 'newuser', email: 'new@example.com', role: 'USER' },
    })
    renderAuthModal()

    await user.click(screen.getByRole('button', { name: 'Open account' }))
    await user.click(screen.getAllByRole('button', { name: 'Create account' })[0])
    await user.type(screen.getByLabelText('Full name'), 'New User')
    await user.type(screen.getByLabelText('Email'), 'new@example.com')
    await user.type(screen.getByLabelText('Username'), 'newuser')
    await user.type(screen.getByLabelText('Password'), 'secure-password')
    await user.click(screen.getAllByRole('button', { name: 'Create account' }).at(-1))

    await waitFor(() => expect(authService.register).toHaveBeenCalledWith({
      username: 'newuser',
      email: 'new@example.com',
      fullName: 'New User',
      password: 'secure-password',
    }))
    expect(authService.login).toHaveBeenCalledWith('newuser', 'secure-password')
    expect(sessionStorage.getItem('ecom_token')).toBe('new-jwt')
    await waitFor(() => expect(screen.queryByText('Create your account')).not.toBeInTheDocument())
  })
})
