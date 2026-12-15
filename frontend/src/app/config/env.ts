
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

if (!apiBaseUrl) {
  throw new Error(
    "La variable VITE_API_BASE_URL est obligatoire."
  )
}

export const BACKEND_URL = apiBaseUrl

export const APP_URL = `${BACKEND_URL}/app`

export const WORKSPACE_DASHBOARD = "/app"

export const ADMIN_DASHBOARD = "/admin"

export const IS_DEV_MODE = import.meta.env.DEV

export const IS_TEST_MODE =
  import.meta.env.MODE === "test"

export const DEFAULT_PAGINATION_LIMIT = 20
