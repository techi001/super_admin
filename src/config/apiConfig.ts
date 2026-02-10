// API Configuration for Special Nest Admin
// Change this URL to switch between development and production environments

export const API_BASE_URL = 'https://api.specialnest.in';

// Helper function to construct API endpoints
export const getApiUrl = (path: string): string => {
    // Ensure path starts with /
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${API_BASE_URL}${normalizedPath}`;
};

// Common API endpoints
export const API_ENDPOINTS = {
    // Auth
    login: `${API_BASE_URL}/api/auth/login`,
    changePassword: `${API_BASE_URL}/api/auth/change-password`,
    profile: `${API_BASE_URL}/api/auth/profile`,

    // Admin
    adminSchools: `${API_BASE_URL}/api/admin/schools`,
    adminUsers: `${API_BASE_URL}/api/admin/users`,
    adminBookings: `${API_BASE_URL}/api/admin/bookings`,
    adminRevenue: `${API_BASE_URL}/api/admin/revenue`,
    adminParents: `${API_BASE_URL}/api/admin/parents`,
    adminServices: `${API_BASE_URL}/api/admin/services`,
    adminSchedules: `${API_BASE_URL}/api/admin/schedules`,
    createUser: `${API_BASE_URL}/api/admin/create-user`,
    createSchool: `${API_BASE_URL}/api/admin/create-school`,
    createSchoolAdmin: `${API_BASE_URL}/api/admin/create-school-admin`,
    adminSchoolAdmins: `${API_BASE_URL}/api/admin-management/school-admin/list`,

    // School-specific (use with schoolId)
    schoolStats: (schoolId: string) => `${API_BASE_URL}/api/schools/${schoolId}/stats`,
    schoolRevenue: (schoolId: string) => `${API_BASE_URL}/api/schools/${schoolId}/revenue`,
    schoolServices: (schoolId: string) => `${API_BASE_URL}/api/schools/${schoolId}/services`,
    schoolSchedules: (schoolId: string) => `${API_BASE_URL}/api/schools/${schoolId}/schedules`,
    schoolBlockDate: (schoolId: string) => `${API_BASE_URL}/api/schools/${schoolId}/block-date`,
    schoolService: (schoolId: string) => `${API_BASE_URL}/api/schools/${schoolId}/service`,

    // Dynamic endpoints
    adminSchool: (id: string) => `${API_BASE_URL}/api/admin/school/${id}`,
    adminUser: (id: string) => `${API_BASE_URL}/api/admin/users/${id}`,
    schoolServiceById: (id: string) => `${API_BASE_URL}/api/schools/service/${id}`,
    schoolScheduleById: (id: string) => `${API_BASE_URL}/api/schools/schedule/${id}`,
};
