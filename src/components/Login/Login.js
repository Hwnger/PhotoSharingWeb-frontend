import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

function Login() {
  // ========== State cho Login ==========
  const [loginName, setLoginName] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // ========== State cho Register ==========
  const [regLoginName, setRegLoginName] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regLocation, setRegLocation] = useState("");
  const [regDescription, setRegDescription] = useState("");
  const [regOccupation, setRegOccupation] = useState("");
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  // ========== Chuyển đổi giữa Login và Register ==========
  const [isLoginMode, setIsLoginMode] = useState(true);

  const { login } = useAuth();
  const navigate = useNavigate();

  // ========== Xử lý LOGIN ==========
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    try {
      const success = await login(loginName, password);
      if (success) {
        navigate("/admin");
      } else {
        setLoginError("Invalid login name or password");
      }
    } catch (err) {
      setLoginError("Login failed. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  // ========== Xử lý REGISTER  ==========
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");

    if (regPassword !== regConfirmPassword) {
      setRegError("Passwords do not match");
      return;
    }

    if (!regLoginName.trim()) {
      setRegError("Login name is required");
      return;
    }
    if (!regPassword.trim()) {
      setRegError("Password is required");
      return;
    }
    if (!regFirstName.trim()) {
      setRegError("First name is required");
      return;
    }
    if (!regLastName.trim()) {
      setRegError("Last name is required");
      return;
    }

    setRegLoading(true);

    try {
      const response = await fetch("http://localhost:8080/user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          login_name: regLoginName,
          password: regPassword,
          first_name: regFirstName,
          last_name: regLastName,
          location: regLocation,
          description: regDescription,
          occupation: regOccupation,
        }),
      });

      if (response.ok) {
        setRegSuccess("Registration successful! Please login.");
        // Xóa form register
        setRegLoginName("");
        setRegPassword("");
        setRegConfirmPassword("");
        setRegFirstName("");
        setRegLastName("");
        setRegLocation("");
        setRegDescription("");
        setRegOccupation("");
        // Tự động chuyển sang mode Login sau 1.5 giây
        setTimeout(() => {
          setIsLoginMode(true);
          setRegSuccess("");
        }, 1500);
      } else {
        const errorText = await response.text();
        setRegError(errorText || "Registration failed");
      }
    } catch (err) {
      setRegError("Network error. Please try again.");
    } finally {
      setRegLoading(false);
    }
  };

  const switchToLogin = () => {
    setIsLoginMode(true);
    setLoginError("");
    setRegError("");
    setRegSuccess("");
  };

  const switchToRegister = () => {
    setIsLoginMode(false);
    setLoginError("");
    setRegError("");
    setRegSuccess("");
  };

  return (
    <div className="login-register-container">
      <div className="login-register-card">
        {/* Tab buttons */}
        <div className="tab-buttons">
          <button
            className={`tab-btn ${isLoginMode ? "active" : ""}`}
            onClick={switchToLogin}
          >
            Login
          </button>
          <button
            className={`tab-btn ${!isLoginMode ? "active" : ""}`}
            onClick={switchToRegister}
          >
            Register
          </button>
        </div>

        {/* ========== LOGIN FORM ========== */}
        {isLoginMode && (
          <form onSubmit={handleLoginSubmit} className="auth-form">
            <h2>Welcome Back</h2>
            {loginError && <div className="error-message">{loginError}</div>}
            <div className="form-group">
              <label>Login Name</label>
              <input
                type="text"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={loginLoading} className="submit-btn">
              {loginLoading ? "Logging in..." : "Login"}
            </button>
            <p className="switch-mode-text">
              Don't have an account?{" "}
              <span onClick={switchToRegister} className="switch-link">
                Register here
              </span>
            </p>
          </form>
        )}

        {/* ========== REGISTER FORM ========== */}
        {!isLoginMode && (
          <form onSubmit={handleRegisterSubmit} className="auth-form">
            <h2>Create Account</h2>
            {regError && <div className="error-message">{regError}</div>}
            {regSuccess && <div className="success-message">{regSuccess}</div>}

            <div className="form-row">
              <div className="form-group">
                <label>First Name *</label>
                <input
                  type="text"
                  value={regFirstName}
                  onChange={(e) => setRegFirstName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Last Name *</label>
                <input
                  type="text"
                  value={regLastName}
                  onChange={(e) => setRegLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Login Name *</label>
              <input
                type="text"
                value={regLoginName}
                onChange={(e) => setRegLoginName(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Confirm Password *</label>
                <input
                  type="password"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                value={regLocation}
                onChange={(e) => setRegLocation(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Occupation</label>
              <input
                type="text"
                value={regOccupation}
                onChange={(e) => setRegOccupation(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Description / Bio</label>
              <textarea
                value={regDescription}
                onChange={(e) => setRegDescription(e.target.value)}
                rows="3"
              />
            </div>

            <button type="submit" disabled={regLoading} className="submit-btn">
              {regLoading ? "Registering..." : "Register Me"}
            </button>

            <p className="switch-mode-text">
              Already have an account?{" "}
              <span onClick={switchToLogin} className="switch-link">
                Login here
              </span>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;