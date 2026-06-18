import "./LoginPage.css";

import React, { useEffect, useState } from "react";

import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";

import slide1 from "../../assets/images/slide1.png";
import slide2 from "../../assets/images/slide2.jpg";
import slide3 from "../../assets/images/slide3.jpg";
import { useAuth } from "../../contexts/AuthContext";
import { Box, Button } from "@mui/material";
import { theme } from "../../theme";

const slides = [
  {
    img: slide1,
    text: "Quản lý toàn bộ hoạt động nhân sự một cách thông minh và linh hoạt.",
  },
  {
    img: slide2,
    text: "Theo dõi, chấm công và đánh giá hiệu suất nhân viên dễ dàng.",
  },
  {
    img: slide3,
    text: "Nâng cao hiệu quả quản lý nhân sự với nền tảng HRM hiện đại.",
  },
];

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  console.log("user trong login:", user);

  const from =
    (location.state as { from?: { pathname?: string } })?.from?.pathname || "/";
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  //  SỬA: SỬ DỤNG USER DATA TRẢ VỀ TỪ LOGIN
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("🔄 Starting login process...");

    try {
      //  NHẬN USER DATA TỪ LOGIN FUNCTION
      const userData = await login(email, password);

      console.log("🎉 Login successful! User data:", userData);
      console.log("👤 User roles:", userData.roles);

      //  KIỂM TRA ROLE TỪ DATA TRẢ VỀ
      if (userData?.roles?.includes("Admin")) {
        console.log("🚀 Redirecting to ADMIN dashboard");
        navigate("/", { replace: true });
      } else {
        console.log("🚀 Redirecting to EMPLOYEE dashboard");
        navigate("/employee/dashboard", { replace: true });
      }
    } catch (error) {
      console.error("💥 Login failed:", error);
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h2 className="login-title">Đăng nhập</h2>
        <Box className="login-subtitle">Đăng nhập vào tài khoản của bạn.</Box>

        <form onSubmit={handleSubmit}>
          <label className="form-label">Tên tài khoản</label>
          <input
            className="form-input"
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Nhập tên tài khoản"
          />

          <label className="form-label">Mật khẩu</label>
          <div className="password-wrapper">
            <input
              className="form-input"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Nhập mật khẩu"
            />
            <span
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          <Button
            type="submit"
            className="btn-primary"
            sx={{ color: theme.light.colors.bgWhite }}
            fullWidth
          >
            Đăng nhập
          </Button>
        </form>
      </div>

      {/* RIGHT SIDE - SLIDER */}
      <div className="login-slider">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`slide ${index === current ? "active" : ""}`}
            style={{ backgroundImage: `url(${slide.img})` }}
          >
            <div className="slide-overlay">
              <h3>{slide.text}</h3>
            </div>
          </div>
        ))}

        {/* Dots */}
        <div className="dots">
          {slides.map((_, idx) => (
            <span
              key={idx}
              className={idx === current ? "dot active" : "dot"}
              onClick={() => setCurrent(idx)}
            ></span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
