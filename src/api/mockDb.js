const DB_KEY = "tasklink_sql_db";

// Exact SQL match structure
const initialDB = {
  customers: [
    { customer_id: "c1", name: 'Ali Ahmed', email: 'ali@gmail.com', password: '12345', phone: '99911122', location: 'Muscat' },
    { customer_id: "c2", name: 'Sara Khalid', email: 'sara@gmail.com', password: '12345', phone: '99933344', location: 'Sohar' },
    { customer_id: "c3", name: 'Mohammed Said', email: 'mohammed@gmail.com', password: '12345', phone: '99955566', location: 'Salalah' }
  ],
  providers: [
    { provider_id: "p1", name: 'Muscat Fast Food Truck', email: 'food@muscat.com', password: '123', phone: '91234567', service_type: 'food_truck', availability: 'available', location: 'Al Seeb, Muscat', approved: true, rating: 4.8, total_ratings: 120 },
    { provider_id: "p2", name: 'Quick Fix Auto', email: 'mechanic@quickfix.om', password: '123', phone: '99887766', service_type: 'car_mechanic', availability: 'busy', location: 'Bousher, Muscat', approved: true, rating: 4.5, total_ratings: 85 },
    { provider_id: "p3", name: 'Sparky Electricals', email: 'electrician@sparky.om', password: '123', phone: '91112222', service_type: 'car_electrician', availability: 'available', location: 'Muttrah, Muscat', approved: true, rating: 4.9, total_ratings: 200 }
  ],
  services: [
    { service_id: "s1", service_name: "Gourmet Burgers & Fries", description: "Best burgers and fries in town, coming right to your location!", price: 15.00, provider_id: "p1" },
    { service_id: "s2", service_name: "Mobile On-Site Repair", description: "Mobile mechanic for all your car troubles on the road.", price: 25.00, provider_id: "p2" },
    { service_id: "s3", service_name: "Emergency Battery & Electrical", description: "Expert in car electrical systems and battery replacements.", price: 20.00, provider_id: "p3" }
  ],
  service_requests: [],
  ratings: [],
  notifications: []
};

// Initialize DB if empty
if (!localStorage.getItem(DB_KEY)) {
  localStorage.setItem(DB_KEY, JSON.stringify(initialDB));
}

// Migration: add notifications array if missing from existing DB
(function migrate() {
  const db = JSON.parse(localStorage.getItem(DB_KEY));
  if (db && !db.notifications) {
    db.notifications = [];
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }
})();

const getDB = () => JSON.parse(localStorage.getItem(DB_KEY));
const saveDB = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));

const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  // === CUSTOMERS ===
  getCustomers: async () => { await delay(); return getDB().customers; },
  getCustomerById: async (id) => { await delay(); return getDB().customers.find(c => c.customer_id === id); },
  getCustomerByEmail: async (email) => { await delay(); return getDB().customers.find(c => c.email === email); },
  createCustomer: async (data) => {
    await delay();
    const db = getDB();
    const newCustomer = { ...data, customer_id: `c${Date.now()}` };
    db.customers.push(newCustomer);
    saveDB(db);
    return newCustomer;
  },
  updateCustomer: async (id, updates) => {
    await delay();
    const db = getDB();
    const ix = db.customers.findIndex(c => c.customer_id === id);
    if (ix > -1) { db.customers[ix] = { ...db.customers[ix], ...updates }; saveDB(db); return db.customers[ix]; }
  },
  deleteCustomer: async (id) => {
    await delay();
    const db = getDB();
    db.customers = db.customers.filter(c => c.customer_id !== id);
    // Cascade delete requests if needed, but for mock db it's fine just removing user
    saveDB(db);
  },

  // === PROVIDERS ===
  getProviders: async () => { await delay(); return getDB().providers; },
  getProviderById: async (id) => { await delay(); return getDB().providers.find(p => p.provider_id === id); },
  createProvider: async (data) => {
    await delay();
    const db = getDB();
    const newProvider = { 
      ...data, 
      provider_id: `p${Date.now()}`,
      availability: 'available',
      approved: false, // UI Specific logic retained
      rating: 0, 
      total_ratings: 0
    };
    db.providers.push(newProvider);
    saveDB(db);
    return newProvider;
  },
  updateProvider: async (id, updates) => {
    await delay();
    const db = getDB();
    const ix = db.providers.findIndex(p => p.provider_id === id);
    if (ix > -1) { db.providers[ix] = { ...db.providers[ix], ...updates }; saveDB(db); return db.providers[ix]; }
  },
  deleteProvider: async (id) => {
    await delay();
    const db = getDB();
    db.providers = db.providers.filter(p => p.provider_id !== id);
    saveDB(db);
  },

  // === SERVICES ===
  getServices: async () => { await delay(); return getDB().services; },
  getServicesByProvider: async (provider_id) => { await delay(); return getDB().services.filter(s => s.provider_id === provider_id); },
  createService: async (data) => {
    await delay();
    const db = getDB();
    const newService = { ...data, service_id: `s${Date.now()}` };
    db.services.push(newService);
    saveDB(db);
    return newService;
  },

  // === SERVICE REQUESTS ===
  getRequests: async () => { await delay(); return getDB().service_requests; },
  getRequestsByCustomer: async (customer_id) => { await delay(); return getDB().service_requests.filter(r => r.customer_id === customer_id); },
  getRequestsByProvider: async (provider_id) => {
    await delay();
    const db = getDB();
    // A provider's requests are those where the service belongs to the provider
    const pServices = db.services.filter(s => s.provider_id === provider_id).map(s => s.service_id);
    return db.service_requests.filter(r => pServices.includes(r.service_id));
  },
  createRequest: async (data) => {
    await delay();
    const db = getDB();
    const newRequest = {
      ...data,
      request_id: `req${Date.now()}`,
      request_time: new Date().toISOString(),
      status: 'pending' // pending, accepted, in_progress, completed, cancelled
    };
    db.service_requests.push(newRequest);
    saveDB(db);
    return newRequest;
  },
  updateRequestStatus: async (request_id, status) => {
    await delay();
    const db = getDB();
    const ix = db.service_requests.findIndex(r => r.request_id === request_id);
    if (ix > -1) {
      db.service_requests[ix].status = status;
      saveDB(db);
      return db.service_requests[ix];
    }
  },

  // === RATINGS ===
  addRating: async (data) => {
    await delay();
    const db = getDB();
    const newRating = { ...data, rating_id: `rating${Date.now()}` };
    db.ratings.push(newRating);

    // Update avg rating on provider. Need to find provider via service -> request
    const request = db.service_requests.find(r => r.request_id === data.request_id);
    if (request) {
      const service = db.services.find(s => s.service_id === request.service_id);
      if (service) {
        const pIndex = db.providers.findIndex(p => p.provider_id === service.provider_id);
        if (pIndex > -1) {
          const p = db.providers[pIndex];
          const total = p.total_ratings + 1;
          const avg = ((p.rating * p.total_ratings) + data.rating_value) / total;
          db.providers[pIndex].rating = Number(avg.toFixed(1));
          db.providers[pIndex].total_ratings = total;
        }
      }
    }
    saveDB(db);
    return newRating;
  },

  // === NOTIFICATIONS ===
  getNotifications: async () => { await delay(200); return getDB().notifications || []; },
  getNotificationsByUser: async (userId, role) => {
    await delay(200);
    const db = getDB();
    return (db.notifications || []).filter(n => n.user_id === userId && n.user_role === role).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },
  createNotification: async ({ user_id, user_role, title, message, type = 'info' }) => {
    await delay(100);
    const db = getDB();
    if (!db.notifications) db.notifications = [];
    const notification = {
      notification_id: `notif${Date.now()}${Math.floor(Math.random()*100)}`,
      user_id,
      user_role,
      title,
      message,
      type, // 'info', 'success', 'warning', 'request'
      read: false,
      created_at: new Date().toISOString()
    };
    db.notifications.push(notification);
    saveDB(db);
    return notification;
  },
  markNotificationRead: async (notificationId) => {
    await delay(100);
    const db = getDB();
    const ix = (db.notifications || []).findIndex(n => n.notification_id === notificationId);
    if (ix > -1) {
      db.notifications[ix].read = true;
      saveDB(db);
      return db.notifications[ix];
    }
  },
  markAllNotificationsRead: async (userId, role) => {
    await delay(100);
    const db = getDB();
    (db.notifications || []).forEach(n => {
      if (n.user_id === userId && n.user_role === role) n.read = true;
    });
    saveDB(db);
  }
};
