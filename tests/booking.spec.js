import { test, expect } from '@playwright/test';

const { BOOKER_USER, BOOKER_PASS } = process.env;

async function login(request) {
  expect(BOOKER_USER, 'BOOKER_USER is not set').toBeTruthy();
  expect(BOOKER_PASS, 'BOOKER_PASS is not set').toBeTruthy();

  const res = await request.post('/auth', {
    data: { username: BOOKER_USER, password: BOOKER_PASS },
  });
  expect(res.ok()).toBeTruthy();
  const { token } = await res.json();
  expect(token).toBeTruthy();
  return token;
}

test.describe('Health and login @smoke', () => {
  test('API health check', async ({ request }) => {
    const res = await request.get('/ping');
    expect(res.status()).toBe(201);
  });

  test('login returns a token', async ({ request }) => {
    const token = await login(request);
    expect(token.length).toBeGreaterThan(5);
  });
});

test.describe('Booking CRUD flow @regression', () => {
  test.describe.configure({ mode: 'serial' });

  let token;
  let bookingId;

  const booking = {
    firstname: 'Jane',
    lastname: 'Doe',
    totalprice: 200,
    depositpaid: true,
    bookingdates: { checkin: '2026-12-15', checkout: '2026-12-20' },
    additionalneeds: 'Dinner',
  };

  test.beforeAll(async ({ request }) => {
    token = await login(request);
  });

  test('create a booking', async ({ request }) => {
    const res = await request.post('/booking', { data: booking });
    expect(res.status()).toBe(200);
    const body = await res.json();
    bookingId = body.bookingid;
    expect(bookingId).toBeTruthy();
    expect(body.booking.firstname).toBe('Jane');
  });

  test('get the booking', async ({ request }) => {
    const res = await request.get(`/booking/${bookingId}`);
    expect(res.status()).toBe(200);
    expect((await res.json()).lastname).toBe('Doe');
  });

  test('update the booking with a token', async ({ request }) => {
    const res = await request.put(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
      data: { ...booking, firstname: 'Janet' },
    });
    expect(res.status()).toBe(200);
    expect((await res.json()).firstname).toBe('Janet');
  });

  test('update without a token is rejected', async ({ request }) => {
    const res = await request.put(`/booking/${bookingId}`, { data: booking });
    expect(res.status()).toBe(403);
  });

  test('delete the booking', async ({ request }) => {
    const res = await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
    });
    expect(res.status()).toBe(201);
    const check = await request.get(`/booking/${bookingId}`);
    expect(check.status()).toBe(404);
  });
});