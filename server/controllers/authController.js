export function authController() {
  return {
    login: "POST /api/auth/login",
    signup: "POST /api/auth/signup",
    logout: "POST /api/auth/logout",
    refresh: "POST /api/auth/refresh-token",
    otp: "POST /api/auth/verify-otp",
    google: "POST /api/auth/google"
  };
}
