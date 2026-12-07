export type UserRole = "student" | "tutor" | "admin"

export type UserType = {
  _id?: string
  name?: string
  email?: string
  phone?: string
  image?: string
  role?: UserRole
  plan?: "free" | "pro"
  emailVerified?: boolean
  createdAt?: string
}
