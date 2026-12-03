/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import { TOKEN_KEY } from "../api/api";
import { loginRequest } from "../api/auth/auth";

const USER_KEY = "user";

const UserContext = createContext(null);

// Reads the saved user so a page refresh keeps the admin logged in.
const loadUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

export function UserProvider({ children }) {
  const [user, setUser] = useState(loadUser);

  const login = async (email, password) => {
    const { token, user } = await loginRequest(email, password);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setUser(user);
    return user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, setUser, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
