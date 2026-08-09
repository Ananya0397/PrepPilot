import { useState } from "react";
// import {Link} from "react-router-dom";
import { Link, useNavigate } from "react-router-dom";
function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
    const navigate = useNavigate();

    async function handleLogin(e: React.FormEvent) {
  e.preventDefault();

  if (email.trim() === "" || password.trim() === "") {
    alert("Please fill all fields");
    return;
  }

  const response = await fetch("http://localhost:5000/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });
const data = await response.json();

if (data.success) {
  localStorage.setItem("token", data.token);

  navigate("/dashboard");
} else {
  alert(data.message);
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