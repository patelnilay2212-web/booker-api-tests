import { test, expect } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.describe('Restful-Booker API', () => {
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
    const res = await request.post('/auth', {
      data: { username: 'admin', password: 'password123' },
    });
    expect(res.ok()).toBeTruthy();
    token = (await res.json()).token;
    expect(token).toBeTruthy();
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

    test('API health check', async ({ request }) => {
    const res = await request.get('/ping');
    expect(res.status()).toBe(201);
  });
});