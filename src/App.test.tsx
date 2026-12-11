import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the Snaply booth heading', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /snaply/i })).toBeInTheDocument();
});
