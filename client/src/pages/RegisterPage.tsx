import { useState } from "react";
// import {Link} from "react-router-dom";
import { Link, useNavigate } from "react-router-dom";
function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
    const navigate = useNavigate();
  async function handleLogin(e: React.FormEvent) {
    console.log("🚀 handleLogin started");
  e.preventDefault();
  if (name.trim()===""||email.trim() === "" || password.trim() === ""||confirmPassword.trim()==="") {
    alert("Please fill all fields");
    return;
  }
  if(password!==confirmPassword) {
    alert("Password does not match")
    return;
  }
  console.log("Register button clicked");
    const response = await fetch("http://localhost:5000/register", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name,
    email,
    password,
  }),
});

const data = await response.json();

if (data.success) {
  alert(data.message);
  navigate("/login");
} else {
  alert(data.message);
}
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Create Account</h1>

        <p>Create your account to start your placement journey.</p>
        <form
            onSubmit={handleLogin}>
                <label>Name</label>
         <input
  type="name"
  placeholder="Enter your name"
  value={name}
  onChange={(e) => setName(e.target.value)}
/>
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
<label>confirm Password</label>
         <input
  type="password"
  placeholder="Confirm your password"
  value={confirmPassword}
  onChange={(e) => setConfirmPassword(e.target.value)}
/>

          <button type="submit">Register</button>
        </form>
        <p>
          Already have an account?
          Login <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;