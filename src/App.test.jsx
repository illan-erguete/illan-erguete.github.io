import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the JavaScript terminal', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /interactive terminal/i })).toBeDefined();
  expect(screen.getByRole('textbox', { name: /terminal/i })).toBeDefined();
});
