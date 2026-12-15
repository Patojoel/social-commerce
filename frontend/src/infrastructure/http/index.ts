
import { BACKEND_URL } from "@/app/config/env"
import { FetchHttpClient } from "./FetchHttpClient"

export const httpClient = new FetchHttpClient(BACKEND_URL)
