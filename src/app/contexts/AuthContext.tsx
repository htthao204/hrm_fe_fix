import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../../api/authApi";
import { employeeApi } from "../../api/employeeApi";
import { jwtDecode } from "jwt-decode";

interface User {
  id: number;
  username: string;
  email: string;
  roles: string[];
  permissions: string[];
}

interface Employee {
  id: number;
  employeeCode: string;
  fullName: string;
  email?: string;
  position?: string;
  department?: string;
  accountId: number;
}

interface AuthContextProps {
  user: User | null;
  employee: Employee | null;
  login: (username: string, password: string) => Promise<User>; //  TRẢ VỀ USER
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextProps>({
  user: null,
  employee: null,
  login: async () => {
    throw new Error("Login not implemented");
  },
  logout: () => {},
  loading: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const storedUser = localStorage.getItem("user");
      const storedEmployee = localStorage.getItem("employee");
      const accessToken = localStorage.getItem("accessToken");

      if (storedUser && accessToken) {
        const decodedToken: any = jwtDecode(accessToken);
        const currentTime = Date.now() / 1000;

        if (decodedToken.exp < currentTime) {
          console.warn("Token expired");
          logout();
          return;
        }

        const userData = JSON.parse(storedUser);
        setUser(userData);

        if (storedEmployee) {
          const employeeData = JSON.parse(storedEmployee);
          setEmployee(employeeData);
          console.log("Employee loaded from localStorage");
        } else {
          console.log("Fetching employee data...");
          await fetchEmployeeData(userData.id);
        }
      }
    } catch (error) {
      console.error("Error initializing auth:", error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeData = async (accountId: number) => {
    try {
      console.log(`🔍 Fetching employee for accountId: ${accountId}`);

      const response = await employeeApi.getEmployeeByAccount(accountId);

      if (response.data && response.data.success) {
        const employeeData = response.data.data;

        const employeeInfo: Employee = {
          id: employeeData.id,
          employeeCode: employeeData.employeeCode,
          fullName: employeeData.fullName,
          email: employeeData.email,
          position: employeeData.position,
          department: employeeData.department,
          accountId: accountId,
        };

        setEmployee(employeeInfo);
        localStorage.setItem("employee", JSON.stringify(employeeInfo));

        console.log(" Employee data saved:", employeeInfo);
      } else {
        console.warn("No employee data found");
      }
    } catch (error: any) {
      console.error("Error fetching employee:", error);

      if (error.response?.status === 404) {
        console.warn("Employee not found for this account");
      }
    }
  };

  //  SỬA: TRẢ VỀ USER DATA
  const login = async (username: string, password: string): Promise<User> => {
    try {
      setLoading(true);

      // 1. GỌI API LOGIN
      const res = await authApi.login({ username, password });
      const { accessToken, refreshToken } = res.data;

      console.log("🔑 Login response:", res.data);

      // 2. DECODE TOKEN ĐỂ LẤY THÔNG TIN USER
      const decoded: any = jwtDecode(accessToken);
      console.log("🎯 Decoded token - user.id:", decoded.id);

      // 3. TẠO USER DATA
      const userData: User = {
        id: decoded.id,
        username: decoded.username,
        email: decoded.email || "",
        roles: decoded.roles || [],
        permissions: decoded.permissions || [],
      };

      // 4. LƯU TOKEN VÀ USER
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);

      console.log(" User saved, now fetching employee data...");

      // 5. GỌI API LẤY EMPLOYEE (KHÔNG CẦN AWAIT - ĐỂ TRÁNH BLOCK)
      fetchEmployeeData(decoded.id).catch((error) => {
        console.error("Failed to fetch employee:", error);
      });

      console.log(" Login completed successfully");

      //  QUAN TRỌNG: TRẢ VỀ USER DATA
      return userData;
    } catch (error: any) {
      console.error("❌ Login failed:", error);

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      localStorage.removeItem("employee");

      alert("Login failed. Please check username/password.");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    console.log("Logging out...");

    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    localStorage.removeItem("employee");

    setUser(null);
    setEmployee(null);

    console.log("Logout completed");
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <div>Loading authentication...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        employee,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
