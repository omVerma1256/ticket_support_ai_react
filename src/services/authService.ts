import type { User } from "../types";

const ACTIVE_USER_KEY = "ai_support_current_user";
const USERS_DB_KEY = "ai_support_registered_users";

// Helper to get registered users from localStorage
const getRegisteredUsers = (): any[] => {
  const users = localStorage.getItem(USERS_DB_KEY);
  return users ? JSON.parse(users) : [];
};

export const authService = {
  /**
   * Register a new user.
   * FUTURE API INTEGRATION: Replace this mock implementation with a POST request to:
   * URL: POST /api/v1/auth/register
   * Body: { fullName, email, password }
   */
  async register(fullName: string, email: string, password: string): Promise<User> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    const users = getRegisteredUsers();
    
    // Check if user already exists
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("An account with this email address already exists.");
    }

    const newUser = {
      id: "usr_" + Math.random().toString(36).substr(2, 9),
      fullName,
      email: email.toLowerCase(),
      // In a real application, NEVER store plain passwords or handle hashing on client-side
      password, 
    };

    users.push(newUser);
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));

    const sessionUser: User = {
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.email,
    };

    localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  },

  /**
   * Authenticate an existing user.
   * FUTURE API INTEGRATION: Replace this mock implementation with a POST request to:
   * URL: POST /api/v1/auth/login
   * Body: { email, password }
   */
  async login(email: string, password: string): Promise<User> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    const users = getRegisteredUsers();
    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      throw new Error("Invalid email or password. Please try again.");
    }

    const sessionUser: User = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
    };

    localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  },

  /**
   * Log the current user out by clearing the session.
   * FUTURE API INTEGRATION: Replace this implementation with a POST request to invalidate token:
   * URL: POST /api/v1/auth/logout
   * Headers: Bearer <token>
   */
  async logout(): Promise<void> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));
    localStorage.removeItem(ACTIVE_USER_KEY);
  },

  /**
   * Fetch current authenticated user.
   * FUTURE API INTEGRATION: Fetch the current user session from the server using:
   * URL: GET /api/v1/auth/me
   * Headers: Bearer <token>
   */
  getCurrentUser(): User | null {
    const userJson = localStorage.getItem(ACTIVE_USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  },
};
