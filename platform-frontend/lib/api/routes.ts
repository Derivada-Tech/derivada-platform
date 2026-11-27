export const API_ROUTES = {
	// Auth (user)
	LOGIN: '/api/auth/login',
	REGISTER: '/api/auth/register',
	REFRESH: '/api/auth/refresh',
	LOGOUT: '/api/auth/logout',

	// Auth (employee)
	EMPLOYEE_ACCEPT_INVITE: '/api/auth/employee/accept-invite',
	EMPLOYEE_LOGIN: '/api/auth/employee/login',
	EMPLOYEE_REFRESH: '/api/auth/employee/refresh',
	EMPLOYEE_LOGOUT: '/api/auth/employee/logout',

	// Users
	GET_USERS: '/api/users',
	GET_USER_BY_ID: (id: string) => `/api/users/${id}`,
	CREATE_USER: '/api/users',
	UPDATE_USER: (id: string) => `/api/users/${id}`,
	DELETE_USER: (id: string) => `/api/users/${id}`,

	// Services
	GET_SERVICES: '/api/services',
	GET_SERVICE_BY_ID: (id: string) => `/api/services/${id}`,
	CREATE_SERVICE: '/api/services',
	UPDATE_SERVICE: (id: string) => `/api/services/${id}`,
	UPDATE_SERVICE_STATUS: (id: string) => `/api/services/${id}`,
	DELETE_SERVICE: (id: string) => `/api/services/${id}`,
	CREATE_SERVICE_WORK: (id: string) => `/api/services/${id}/works`,
	DELETE_SERVICE_WORK: (serviceId: string, workId: string) =>
		`/api/services/${serviceId}/works/${workId}`,

	// Employees
	GET_EMPLOYEES: '/api/employees',
	GET_EMPLOYEE_BY_ID: (id: string) => `/api/employees/${id}`,
	CREATE_EMPLOYEE: '/api/employees',
	UPDATE_EMPLOYEE: (id: string) => `/api/employees/${id}`,
	DELETE_EMPLOYEE: (id: string) => `/api/employees/${id}`,

	// Customers
	GET_CUSTOMERS: '/api/customers',
	GET_CUSTOMER_BY_ID: (id: string) => `/api/customers/${id}`,
	CREATE_CUSTOMER: '/api/customers',
	UPDATE_CUSTOMER: (id: string) => `/api/customers/${id}`,
	DELETE_CUSTOMER: (id: string) => `/api/customers/${id}`,

	// Works
	GET_WORKS: '/api/works',
	GET_WORK_BY_ID: (id: string) => `/api/works/${id}`,
	CREATE_WORK: '/api/works',
	UPDATE_WORK: (id: string) => `/api/works/${id}`,
	DELETE_WORK: (id: string) => `/api/works/${id}`,
	SEARCH_WORK_MATERIALS: (query: string) =>
		`/api/works/materials/search?query=${encodeURIComponent(query)}`,
	ADD_WORK_MATERIAL: (workId: string) => `/api/works/${workId}/materials`,
	UPDATE_WORK_MATERIAL: (workId: string, materialId: string) =>
		`/api/works/${workId}/materials/${materialId}`,
	DELETE_WORK_MATERIAL: (workId: string, materialId: string) =>
		`/api/works/${workId}/materials/${materialId}`,
	ADD_WORK_EXTRA_COST: (workId: string) => `/api/works/${workId}/extra-costs`,
	UPDATE_WORK_EXTRA_COST: (workId: string, extraCostId: string) =>
		`/api/works/${workId}/extra-costs/${extraCostId}`,
	DELETE_WORK_EXTRA_COST: (workId: string, extraCostId: string) =>
		`/api/works/${workId}/extra-costs/${extraCostId}`,
	ADD_WORK_EMPLOYEE: (workId: string) => `/api/works/${workId}/employees`,
	UPDATE_WORK_EMPLOYEE: (workId: string, allocationId: string) =>
		`/api/works/${workId}/employees/${allocationId}`,
	DELETE_WORK_EMPLOYEE: (workId: string, employeeId: string) =>
		`/api/works/${workId}/employees/${employeeId}`,

	// CAD
	CAD_EXTRACT_MATERIALS: '/api/cad/extract-materials',
	CAD_EXTRACT: '/api/cad/extract',
};
