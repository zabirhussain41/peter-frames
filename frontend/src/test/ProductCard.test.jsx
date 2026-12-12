import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProductCard from '../components/ProductCard'
import { PRODUCTS } from '../data/products'
import { StoreProvider, useStore } from '../store/StoreProvider'
import { AuthProvider } from '../context/AuthContext'

function CartCount() {
  const { count } = useStore()
  return <output aria-label="Bag item count">{count}</output>
}

function renderProductCard(product = PRODUCTS[0]) {
  return render(
    <AuthProvider>
      <StoreProvider>
        <ProductCard product={product} index={0} />
        <CartCount />
      </StoreProvider>
    </AuthProvider>
  )
}

describe('Peter Frame product card', () => {
  it('renders eyewear details and INR pricing', () => {
    renderProductCard()

    expect(screen.getByText('Aero Titan')).toBeInTheDocument()
    expect(screen.getByText('₹2,499')).toBeInTheDocument()
    expect(screen.getByText('₹3,999')).toBeInTheDocument()
    expect(screen.getByText('38% off')).toBeInTheDocument()
    expect(screen.getByText(/56-16-145/)).toBeInTheDocument()
  })

  it('adds the selected frame to the shared bag', async () => {
    const user = userEvent.setup()
    renderProductCard()

    await user.click(screen.getByRole('button', { name: 'Add to bag' }))

    expect(screen.getByLabelText('Bag item count')).toHaveTextContent('1')
  })
})
