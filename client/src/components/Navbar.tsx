import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav>
     <div className="logo">
  <Link to="/" className="logo-link">
    <h2>PrepPilot</h2>
  </Link>
</div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <a href="#features">Features</a>
        <a href="#about">About</a>
      </div>

      <div className="nav-buttons">
        <Link to="/login">
          <button>Login</button>
        </Link>

        <Link to="/register">
          <button>Register</button>
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;