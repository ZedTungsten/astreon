import { createContext } from "react"

export interface User {
  id: number
  username: string
  email: string
  first_name?: string
  last_name?: string
  role: "admin" | "manager" | "accountant"
  company_id: number
}

export interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string, companyId: number) => Promise<void>
  logout: () => Promise<void>
  isAuthenticated: boolean
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: false,
  login: async () => {},
  logout: async () => {},
  isAuthenticated: false,
})
