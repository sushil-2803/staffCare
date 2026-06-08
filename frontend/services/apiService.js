const API_BASE = import.meta.env.VITE_API_URL || '/api';

const handleResponse = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const apiService = {
  getStaff: async () => {
    const res = await fetch(`${API_BASE}/staff`);
    return handleResponse(res);
  },

  getConfigs: async () => {
    const res = await fetch(`${API_BASE}/staff/configs`);
    return handleResponse(res);
  },

  getAbsences: async (staffId) => {
    const url = staffId ? `${API_BASE}/absences?staffId=${staffId}` : `${API_BASE}/absences`;
    const res = await fetch(url);
    return handleResponse(res);
  },

  getExtraWorks: async (staffId) => {
    const url = staffId ? `${API_BASE}/extra-works?staffId=${staffId}` : `${API_BASE}/extra-works`;
    const res = await fetch(url);
    return handleResponse(res);
  },

  getExpenditures: async (staffId) => {
    const url = staffId ? `${API_BASE}/expenditures?staffId=${staffId}` : `${API_BASE}/expenditures`;
    const res = await fetch(url);
    return handleResponse(res);
  },

  getSalaryPayments: async ({ staffId, month, year } = {}) => {
    const params = new URLSearchParams();
    if (staffId) params.set('staffId', staffId);
    if (month !== undefined) params.set('month', month);
    if (year !== undefined) params.set('year', year);

    const query = params.toString();
    const res = await fetch(`${API_BASE}/salary-payments${query ? `?${query}` : ''}`);
    return handleResponse(res);
  },

  addStaff: async (staff, config) => {
    const res = await fetch(`${API_BASE}/staff`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ staff, config })
    });
    return handleResponse(res);
  },

  updateStaff: async (id, staffUpdates, configUpdates) => {
    const res = await fetch(`${API_BASE}/staff/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ staffUpdates, configUpdates })
    });
    return handleResponse(res);
  },

  deleteStaff: async (id) => {
    const res = await fetch(`${API_BASE}/staff/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(res);
  },

  addAbsence: async (absence) => {
    const res = await fetch(`${API_BASE}/absences`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(absence)
    });
    return handleResponse(res);
  },

  deleteAbsence: async (id) => {
    const res = await fetch(`${API_BASE}/absences/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(res);
  },

  addExtraWork: async (work) => {
    const res = await fetch(`${API_BASE}/extra-works`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(work)
    });
    return handleResponse(res);
  },

  deleteExtraWork: async (id) => {
    const res = await fetch(`${API_BASE}/extra-works/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(res);
  },

  addExpenditure: async (exp) => {
    const res = await fetch(`${API_BASE}/expenditures`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(exp)
    });
    return handleResponse(res);
  },

  deleteExpenditure: async (id) => {
    const res = await fetch(`${API_BASE}/expenditures/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(res);
  },

  recordSalaryPayment: async (payment) => {
    const res = await fetch(`${API_BASE}/salary-payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payment)
    });
    return handleResponse(res);
  },

  deleteSalaryPayment: async (id) => {
    const res = await fetch(`${API_BASE}/salary-payments/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(res);
  }
};

// Expose alias to simplify migration and compatibility
export const mockDb = apiService;
