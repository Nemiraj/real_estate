const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://treksbeproperties.com/api/';

// Get auth token from localStorage
const getToken = () => localStorage.getItem('token');

// API request helper with auth
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
};

//
// 🔹 AUTH API (ONLY LOGIN FOR NOW – PHP BACKEND HAS LOGIN ONLY)
//
export const authApi = {
  login: async (email, password) => {
    return apiRequest('auth.php?action=login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },

  register: async (username, email, password) => {
    return apiRequest('auth.php?action=register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password })
    });
  },

verifyToken: async () => {
  return apiRequest('auth.php?action=verify');

  }
};

//
// 🔹 MAIN API
//
export const api = {

  // ---------------- PROPERTIES ----------------

  // GET ALL PROPERTIES
 // ---------------- PROPERTIES ----------------

// GET ALL PROPERTIES (with filters)
getAllProperties: async (filters = {}) => {
  // Build query string from filters
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, value);
  });

  const query = params.toString(); // type=villa&city=Mumbai...

  return apiRequest(`properties.php${query ? `?${query}` : ''}`);
},

// GET PROPERTY BY ID (backend not separate, filter in frontend)
getPropertyById: async (id) => {
  const all = await apiRequest(`properties.php`);
  return all.find(p => p.id == id);
},


  // ---------------- NEW LAUNCH ----------------

  // PHP route: /api/newLaunch   (we matched React style)
  getNewLaunches: async () => {
    return apiRequest("getNewLaunches.php");
  },

  // Same logic for single item
  getNewLaunchById: async (id) => {
    const all = await apiRequest("getNewLaunches.php");
    return all.find(n => n.id == id);
  },

  // ---------------- ENQUIRIES ----------------

  createEnquiry: async (enquiryData) => {
    return apiRequest('enquiries.php', {
      method: 'POST',
      body: JSON.stringify(enquiryData)
    });
  }
};
