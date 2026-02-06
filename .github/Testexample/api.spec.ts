import { test, expect } from '@playwright/test';

// Playwright API test for GET /products/1

test('GET /products/1 returns valid product', async ({ request }) => {
  const endpoint = 'https://fakestoreapi.com/products/1';
  console.log(`Sending GET request to: ${endpoint}`);

  const response = await request.get(endpoint);
  console.log(`Received status: ${response.status()}`);

  // Verify status
  expect(response.status()).toBe(200);

  // Parse JSON
  const data = await response.json();
  console.log('Response body:', data);

  // Validate required keys
  for (const key of ['id', 'title', 'price', 'category', 'description']) {
    expect(data).toHaveProperty(key);
  }

  // Log product title and price
  console.log(`Product: ${data.title}, Price: ${data.price}`);
});
