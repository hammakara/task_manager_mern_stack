export const BASE_URL = "http://localhost:5000";

export const API_PATHS = {
  AUTH: {
    REGISTER: "/api/auth/register",
    LOGIN: "/api/auth/login",
    GET_PROFILE: "/api/auth/profile",
    UPLOAD_IMAGE: "/api/auth/upload-image",
  },

  USERS: {
    GET_ALL: "/api/users",
    CREATE: "/api/users",
    GET_BY_ID: (id) => `/api/users/${id}`,
    UPDATE: (id) => `/api/users/${id}`,
    DELETE: (id) => `/api/users/${id}`,
  },

  TASKS: {
    // Dashboard
    DASHBOARD_ADMIN: "/api/tasks/dashboard-data",
    DASHBOARD_USER: "/api/tasks/user-dashboard-data",

    // CRUD
    GET_ALL: "/api/tasks",
    CREATE: "/api/tasks",
    GET_BY_ID: (id) => `/api/tasks/${id}`,
    UPDATE: (id) => `/api/tasks/${id}`,
    DELETE: (id) => `/api/tasks/${id}`,

    // Additional Actions
    UPDATE_STATUS: (id) => `/api/tasks/${id}/status`,
    UPDATE_TODO: (id) => `/api/tasks/${id}/todo`,
  },

  REPORTS: {
    EXPORT_TASKS: "/api/reports/export/tasks",
    EXPORT_USERS: "/api/reports/export/users",
  },
};
