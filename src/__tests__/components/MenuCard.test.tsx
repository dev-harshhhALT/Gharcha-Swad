import { render, screen, fireEvent } from '@testing-library/react';
import { MenuCard } from '@/components/MenuCard';
import { MenuItem } from '@/types';

// Mock hooks
jest.mock('@/hooks/useLanguage', () => ({
  useLanguage: () => ({ t: (key: string) => key }),
}));

describe('MenuCard', () => {
  const mockItem: MenuItem = {
    id: '1',
    _id: '1',
    nameEnglish: 'Test Item',
    nameMarathi: 'Test Marathi',
    description: 'Test Description',
    price: 100,
    category: 'lunch',
    available: true,
    isAvailable: true,
  };

  const mockOnAdd = jest.fn();

  it('renders item details correctly', () => {
    render(<MenuCard item={mockItem} index={0} onAdd={mockOnAdd} />);

    expect(screen.getByText('Test Item')).toBeInTheDocument();
    expect(screen.getByText('Test Marathi')).toBeInTheDocument();
    expect(screen.getByText('₹100')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });

  it('calls onAdd when Add to Cart is clicked', () => {
    render(<MenuCard item={mockItem} index={0} onAdd={mockOnAdd} />);

    const button = screen.getByTestId('add-to-cart-btn');
    fireEvent.click(button);

    expect(mockOnAdd).toHaveBeenCalledWith(mockItem);
  });

  it('renders special badge for special category', () => {
    const specialItem = { ...mockItem, category: 'special' };
    render(<MenuCard item={specialItem} index={0} onAdd={mockOnAdd} />);

    expect(screen.getByText('⭐ SPECIAL')).toBeInTheDocument();
  });
});
