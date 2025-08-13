import { apiGet, apiPost, apiPut } from './client';

// Auth
export async function handleRegister(payload: { name: string; email: string; password: string }) {
  return apiPost('/auth/register', payload);
}
export async function handleLogin(payload: { email: string; password: string }) {
  return apiPost('/auth/login', payload);
}
export async function handleLogout() { return apiPost('/auth/logout'); }
export async function handleMe() { return apiGet('/auth/me'); }

// Marketplace
export async function getProducts(params?: { q?: string; category?: string }) {
  const query = new URLSearchParams(params as any).toString();
  return apiGet(`/products${query ? `?${query}` : ''}`);
}
export async function handleAddToCart(productId: string, quantity = 1) {
  return apiPost('/cart/add', { productId, quantity });
}
export async function handleRemoveFromCart(productId: string) {
  return apiPost('/cart/remove', { productId });
}
export async function handleGetCart() { return apiGet('/cart'); }
export async function handleCheckout() { return apiPost('/cart/checkout'); }

// Restaurants
export async function getRestaurants() { return apiGet('/restaurants'); }
export async function getRestaurantMenu(restaurantId: string) { return apiGet(`/restaurants/${restaurantId}/menu`); }
export async function handlePlaceFoodOrder(payload: { restaurantId: string; items: { itemId: string; quantity: number }[] }) {
  return apiPost('/restaurants/order', payload);
}

// Vehicles
export async function getVehicles() { return apiGet('/vehicles'); }
export async function handleBookTestDrive(vehicleId: string, datetime: string) { return apiPost(`/vehicles/${vehicleId}/test-drive`, { datetime }); }
export async function handleRequestQuote(vehicleId: string) { return apiPost(`/vehicles/${vehicleId}/quote`); }

// Stays
export async function handleSearchStays(params: { destination?: string }) {
  const query = new URLSearchParams(params as any).toString();
  return apiGet(`/stays/search${query ? `?${query}` : ''}`);
}
export async function getRooms(propertyId: string) { return apiGet(`/stays/${propertyId}/rooms`); }
export async function handleBookRoom(payload: { propertyId: string; roomId: string; dates: { checkIn: string; checkOut: string } }) {
  return apiPost('/stays/book', payload);
}
export async function handleCancelBooking(bookingId: string) { return apiPost(`/stays/bookings/${bookingId}/cancel`); }

// Airtime/Data
export async function handlePurchaseAirtime(payload: { phone: string; network: string; amount: number }) { return apiPost('/airtime/purchase', payload); }
export async function handlePurchaseData(payload: { phone: string; network: string; bundleId: string }) { return apiPost('/airtime/data', payload); }

// Wallet
export async function handleGetBalance() { return apiGet('/wallet/balance'); }
export async function handleGetTransactions() { return apiGet('/wallet/transactions'); }
export async function handleTopUp(amount: number) { return apiPost('/wallet/topup', { amount }); }
export async function handleWithdraw(amount: number) { return apiPost('/wallet/withdraw', { amount }); }
export async function handleTransfer(payload: { amount: number; recipient: string }) { return apiPost('/wallet/transfer', payload); }

// Profile
export async function handleGetProfile() { return apiGet('/user/profile'); }
export async function handleUpdateProfile(payload: { name?: string }) { return apiPut('/user/profile', payload); }