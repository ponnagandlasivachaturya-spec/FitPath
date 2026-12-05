import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

// Charts need a real canvas, which jsdom does not have
vi.mock('chart.js/auto', () => ({ default: class { destroy() {} } }));
vi.mock('./api.js', async () => {
  const actual = await vi.importActual('./api.js');
  return { ...actual, api: { login: vi.fn(), register: vi.fn(), me: vi.fn(), goals: vi.fn(), list: vi.fn(), add: vi.fn(), remove: vi.fn(), saveSleep: vi.fn(), saveMe: vi.fn(), saveGoals: vi.fn() } };
});
import { api, ApiError } from './api.js';
import App from './App.jsx';

beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); });
afterEach(cleanup);

const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('login screen', () => {
  it('shows the logo, fields and buttons', () => {
    render(<App />);
    expect(screen.getByRole('img', { name: 'FitPath' })).toBeTruthy();
    expect(screen.getByLabelText('Email')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign up' })).toBeTruthy();
  });

  it('rejects an invalid email without calling the server', () => {
    render(<App />);
    type('Email', 'not-an-email');
    type('Password', 'secret1');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('alert').textContent).toBe('Enter a valid email address.');
    expect(api.login).not.toHaveBeenCalled();
  });

  it('rejects a short password', () => {
    render(<App />);
    type('Email', 'a@b.com');
    type('Password', '123');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('alert').textContent).toBe('Password must be at least 6 characters.');
  });

  it('sign up asks for a name', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }));
    expect(screen.getByLabelText('Name')).toBeTruthy();
    type('Email', 'a@b.com');
    type('Password', 'secret1');
    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }));
    expect(screen.getByRole('alert').textContent).toBe('Enter your name.');
    expect(api.register).not.toHaveBeenCalled();
  });

  it('shows the server error for a wrong password', async () => {
    api.login.mockRejectedValue(new ApiError('Invalid email or password', 401));
    render(<App />);
    type('Email', 'a@b.com');
    type('Password', 'wrongpass');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Invalid email or password'));
  });

  it('explains how to create the demo account when it is missing', async () => {
    api.login.mockRejectedValue(new ApiError('Invalid email or password', 401));
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'View demo account' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/npm run seed/));
  });
});

describe('after login', () => {
  const stubData = () => {
    api.me.mockResolvedValue({ id: 1, name: 'Sam', email: 's@x.com', bio: '', age: null, height_cm: null, weight_kg: null });
    api.goals.mockResolvedValue({ calories: 2200, water_ml: 2500, sleep_hours: 8, weekly_active_min: 240 });
    api.list.mockResolvedValue([]);
  };

  it('a new user sees an empty dashboard', async () => {
    stubData();
    api.login.mockResolvedValue({ token: 't', user: { id: 1, name: 'Sam', email: 's@x.com' } });
    render(<App />);
    type('Email', 's@x.com');
    type('Password', 'secret1');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await screen.findByText('Hi, Sam');
    expect(screen.getByText(/Nothing logged yet/)).toBeTruthy();
    expect(screen.getByText('0 of 2200 kcal')).toBeTruthy();
  });

  it('shows a retry message when the data cannot be loaded', async () => {
    api.login.mockResolvedValue({ token: 't', user: { id: 1, name: 'Sam', email: 's@x.com' } });
    api.me.mockRejectedValue(new ApiError('Cannot reach the server.', 0));
    api.goals.mockResolvedValue({});
    api.list.mockResolvedValue([]);
    render(<App />);
    type('Email', 's@x.com');
    type('Password', 'secret1');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await screen.findByText('Could not load your data');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
  });

  it('rejects an empty workout without calling the server', async () => {
    stubData();
    api.login.mockResolvedValue({ token: 't', user: { id: 1, name: 'Sam', email: 's@x.com' } });
    render(<App />);
    type('Email', 's@x.com');
    type('Password', 'secret1');
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await screen.findByText('Hi, Sam');
    fireEvent.click(screen.getByRole('button', { name: /Workouts/ }));
    type('Minutes', '0');
    fireEvent.click(screen.getByRole('button', { name: 'Add workout' }));
    expect(screen.getByRole('alert').textContent).toBe('Enter the minutes you trained.');
    expect(api.add).not.toHaveBeenCalled();
  });
});
