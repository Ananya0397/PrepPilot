import { useState } from "react";
// import {Link} from "react-router-dom";
import { Link, useNavigate } from "react-router-dom";
function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
    const navigate = useNavigate();
  function handleLogin(e: React.FormEvent) {
  e.preventDefault();
  if (email.trim() === "" || password.trim() === "") {
    alert("Please fill all fields");
  } else {
    navigate("/dashboard");
  }
}
  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Welcome Back 👋</h1>

        <p>Login to continue your placement journey.</p>
        <form
            onSubmit={handleLogin}>
          <label>Email</label>
         <input
  type="email"
  placeholder="Enter your email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>
          <label>Password</label>
          <input
  type="password"
  placeholder="Enter your password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
/>

          <button type="submit">Login</button>
         <p>
  <Link to="/forgot-password">Forgot Password?</Link>
</p>
        </form>
        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;