const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

const handleAuthError = (res) => {
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Authentication required');
  }
};

const createEntityStore = (collection) => ({
  list: async () => {
    const res = await fetch(`/api/entity/${collection}`, { headers: getHeaders(), cache: 'no-store' });
    handleAuthError(res);
    return res.json();
  },
  get: async (id) => {
    const res = await fetch(`/api/entity/${collection}/${id}`, { headers: getHeaders(), cache: 'no-store' });
    handleAuthError(res);
    if (!res.ok) throw new Error("Not found");
    return res.json();
  },
  create: async (record) => {
    const res = await fetch(`/api/entity/${collection}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(record)
    });
    handleAuthError(res);
    return res.json();
  },
  update: async (id, record) => {
    const res = await fetch(`/api/entity/${collection}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(record)
    });
    handleAuthError(res);
    return res.json();
  },
  delete: async (id) => {
    const res = await fetch(`/api/entity/${collection}/${id}`, { 
      method: 'DELETE',
      headers: getHeaders()
    });
    handleAuthError(res);
    return res.json();
  }
});

export const api = {
  auth: {
    login: async (email, password) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Login failed');
      const data = await res.json();
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      return data;
    },
    register: async (name, email, password) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Registration failed');
      const data = await res.json();
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      return data;
    },
    logout: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    },
    me: async () => {
      const res = await fetch('/api/auth/me', { headers: getHeaders(), cache: 'no-store' });
      if (!res.ok) throw new Error('Not authenticated');
      return res.json();
    },
    updateProfile: async (data) => {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update profile');
      const updated = await res.json();
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    },
    resetPasswordRequest: async (email) => {
      const res = await fetch('/api/auth/reset-password-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      return res.json();
    },
    resetPassword: async ({ resetToken, newPassword }) => {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, password: newPassword })
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to reset password');
      return res.json();
    }
  },
  entities: {
    Quiz: createEntityStore('Quiz'),
    Category: createEntityStore('Category'),
    Settings: createEntityStore('Settings'),
    GameSession: {
      create: async (data) => {
        const res = await fetch(`/api/session`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(data)
        });
        return res.json();
      },
      get: async (id) => {
        const res = await fetch(`/api/session/${id}`, { headers: getHeaders(), cache: 'no-store' });
        if (!res.ok) throw new Error("Not found");
        return res.json();
      },
      update: async (id, data) => {
        const res = await fetch(`/api/session/${id}`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(data)
        });
        return res.json();
      },
      filter: async ({ game_pin }) => {
        const res = await fetch(`/api/session?game_pin=${game_pin}`, { headers: getHeaders(), cache: 'no-store' });
        return res.json();
      }
    }
  }
};

export const apiClient = api;
