const USERS_KEY = 'thirdbiome_users_v1';
const SESSION_KEY = 'thirdbiome_session_v1';
const ORDERS_KEY = 'thirdbiome_orders_v1';

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage quota errors
  }
}

function readOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeOrders(orders) {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // ignore
  }
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function signUpUser({ name, email, phone, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = readUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists. Please sign in.' };
  }
  const user = {
    id: `usr_${Date.now()}`,
    name: name.trim(),
    email: cleanEmail,
    phone: phone.trim(),
    address: '',
    landmark: '',
    city: '',
    state: 'Karnataka',
    pincode: '',
    password,
    createdAt: new Date().toISOString(),
  };
  writeUsers([...users, user]);
  const session = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    landmark: user.landmark,
    city: user.city,
    state: user.state,
    pincode: user.pincode,
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
  return { ok: true, user: session };
}

export function signInUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = readUsers();
  const found = users.find((u) => u.email === cleanEmail);
  if (!found) {
    return { ok: false, error: 'No account found for that email. Create one with Sign Up.' };
  }
  if (found.password !== password) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }
  const session = {
    id: found.id,
    name: found.name,
    email: found.email,
    phone: found.phone || '',
    address: found.address || '',
    landmark: found.landmark || '',
    city: found.city || '',
    state: found.state || 'Karnataka',
    pincode: found.pincode || '',
    protocolPaused: !!found.protocolPaused,
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
  return { ok: true, user: session };
}

export function signOutUser() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function updateAccountProfile(patch) {
  const current = getCurrentUser();
  if (!current) return null;
  const updated = {
    ...current,
    ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
    ...(patch.phone !== undefined ? { phone: patch.phone.trim() } : {}),
    ...(patch.address !== undefined ? { address: patch.address.trim() } : {}),
    ...(patch.landmark !== undefined ? { landmark: patch.landmark.trim() } : {}),
    ...(patch.city !== undefined ? { city: patch.city.trim() } : {}),
    ...(patch.state !== undefined ? { state: patch.state } : {}),
    ...(patch.pincode !== undefined ? { pincode: patch.pincode.trim() } : {}),
    ...(patch.protocolPaused !== undefined ? { protocolPaused: patch.protocolPaused } : {}),
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    const users = readUsers().map((u) =>
      u.email === current.email ? { ...u, ...updated } : u
    );
    writeUsers(users);
  } catch {
    // ignore
  }
  return updated;
}

export function saveOrder(order) {
  const orders = readOrders();
  writeOrders([order, ...orders]);
}

export function findOrderByQuery(query) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const orders = readOrders();
  return (
    orders.find(
      (o) =>
        o.id.toLowerCase() === q ||
        o.email.toLowerCase() === q ||
        (o.phone || '').replace(/\s+/g, '').toLowerCase() === q.replace(/\s+/g, '')
    ) || null
  );
}

export function getOrdersForUser(user) {
  if (!user) return [];
  const orders = readOrders();
  return orders.filter((o) => o.email.toLowerCase() === user.email.toLowerCase());
}
