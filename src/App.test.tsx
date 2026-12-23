import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

const setup = () => {
  const user = userEvent.setup();
  const { container } = render(<App />);
  const cellAt = (row: number, col: number) =>
    container.querySelectorAll('.board-row')[row].children[col];
  const play = async (...cols: number[]) => {
    for (const col of cols) {
      await user.click(cellAt(0, col));
    }
  };
  return { user, container, cellAt, play };
};

test('renders an empty 6x7 board with player 1 to move', () => {
  const { container } = setup();
  expect(container.querySelectorAll('.board-row')).toHaveLength(6);
  expect(container.querySelectorAll('.cell.player0')).toHaveLength(42);
  expect(screen.getByText('Current player: 1')).toBeInTheDocument();
});

test('pieces fall to the lowest empty row and turns alternate', async () => {
  const { cellAt, play } = setup();
  await play(3, 3);
  expect(cellAt(5, 3)).toHaveClass('player1');
  expect(cellAt(4, 3)).toHaveClass('player2');
  expect(screen.getByText('Current player: 1')).toBeInTheDocument();
});

test.each([
  ['horizontal', [0, 0, 1, 1, 2, 2, 3]],
  ['vertical', [0, 1, 0, 1, 0, 1, 0]],
  ['rising diagonal', [0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3]],
  ['falling diagonal', [6, 5, 5, 4, 4, 3, 4, 3, 3, 0, 3]],
])('detects a %s win and ignores later moves', async (_name, moves) => {
  const { container, play } = setup();
  await play(...moves);
  expect(screen.getByText('Player 1 wins!')).toBeInTheDocument();
  await play(5);
  expect(container.querySelectorAll('.cell.player0')).toHaveLength(42 - moves.length);
});

test('declares a draw when the board fills with no winner', async () => {
  const { container, play } = setup();
  await play(
    0, 0, 0, 0, 0,
    1, 1, 1, 1, 1, 1,
    2, 2, 2, 2, 2, 2,
    3, 3, 3, 3, 3, 3,
    0,
    4, 4, 4, 4, 4, 4,
    5, 5, 5, 5, 5, 5,
    6, 6, 6, 6, 6, 6,
  );
  expect(container.querySelectorAll('.cell.player0')).toHaveLength(0);
  expect(screen.getByText('Game is a draw!')).toBeInTheDocument();
});

test('reset clears the board', async () => {
  const { user, container, play } = setup();
  await play(0, 1, 0, 1, 0, 1, 0);
  await user.click(screen.getByRole('button', { name: 'Reset Game' }));
  expect(container.querySelectorAll('.cell.player0')).toHaveLength(42);
  expect(screen.getByText('Current player: 1')).toBeInTheDocument();
});
