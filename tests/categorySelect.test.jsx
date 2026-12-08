// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import CategorySelect from '../src/admin/CategorySelect.jsx'

window.HTMLElement.prototype.scrollIntoView = () => {} // jsdom has no layout
afterEach(cleanup)

const products = [
  { value: 1, label: 'Shimla Red Apples · 1 kg' },
  { value: 2, label: 'Robusta Bananas · 1 dozen' },
  { value: 3, label: 'Green Apples · 500 g' },
]
const open = (props = {}) => {
  const onChange = vi.fn()
  render(<CategorySelect searchable label="Product" placeholder="Pick a product…" value="" options={products} onChange={onChange} {...props} />)
  fireEvent.click(screen.getByRole('button', { name: /Product/ }))
  return { onChange, box: screen.getByRole('searchbox', { name: 'Search products' }) }
}
const shown = () => screen.getAllByRole('option').map((o) => o.textContent)

describe('CategorySelect with search', () => {
  it('filters the list as you type, matching every word in any order', () => {
    const { box } = open()
    expect(shown()).toHaveLength(3)
    fireEvent.change(box, { target: { value: 'apples red' } })
    expect(shown()).toEqual(['Shimla Red Apples · 1 kg'])
  })
  it('Enter picks the top match without submitting the form', () => {
    const { box, onChange } = open()
    fireEvent.change(box, { target: { value: 'apple' } })
    fireEvent.keyDown(box, { key: 'ArrowDown' })
    fireEvent.keyDown(box, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith('3') // second apple
    expect(screen.queryByRole('listbox')).toBeNull()
  })
  it('says so when nothing matches, and a space types into the box', () => {
    const { box } = open()
    fireEvent.change(box, { target: { value: 'mango' } })
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(screen.getByText(/No matches/).textContent).toContain('mango')
    const e = fireEvent.keyDown(box, { key: ' ' })
    expect(e).toBe(true) // not prevented
  })
  it('has no search box unless asked for', () => {
    render(<CategorySelect value="" options={['Fruits', 'Bakery']} onChange={() => {}} />)
    fireEvent.click(screen.getByRole('button'))
    expect(screen.queryByRole('searchbox')).toBeNull()
    expect(shown()).toEqual(['Fruits', 'Bakery'])
  })
})
