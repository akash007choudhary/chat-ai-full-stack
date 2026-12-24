import { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed");
        return;
      }

      setUser(data.user);
    } catch (err) {
      console.log(err);
      setError("Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = "http://localhost:3000/api/auth/google";
  };
  const handleMouseMove = (e) => {
    const circle = e.currentTarget.querySelector(".circleThree");

    const rect = circle.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const x = e.clientX - centerX;
    const y = e.clientY - centerY;

    const moveX = Math.max(-25, Math.min(25, x * 0.2));
    const moveY = Math.max(-25, Math.min(25, y * 0.2));

    circle.style.transform = `translate(${moveX}px, ${moveY}px)`;
  };

  const handleMouseLeave = (e) => {
    const circle = e.currentTarget.querySelector(".circleThree");

    circle.style.transform = "translate(0, 0)";
  };

  return (
    <div className="loginPage">
      <div
        className="loginLeft"
        onPointerMove={handleMouseMove}
        onPointerLeave={handleMouseLeave}
      >
        {/* LOGO */}
        <div className="loginBrand">
          <span className="brandIcon">Σ</span>
          <span>SigmaGPT</span>
        </div>

        {/* HEADING */}
        <div className="loginContent">
          <p className="eyebrow">YOUR SPACE TO THINK BIGGER</p>

          <h1>
            Ideas deserve
            <br />
            <span>no boundaries.</span>
          </h1>

          <p className="loginDescription">
            A smarter space for your thoughts, ideas, creativity and
            conversations.
          </p>
        </div>

        {/* CIRCLE - OUTSIDE LOGIN CONTENT */}
        <div className="loginDecoration">
          <div className="decorationCircle circleOne"></div>
          <div className="decorationCircle circleTwo"></div>

          <div className="decorationCircle circleThree">
            <div className="orbCore"></div>
          </div>
        </div>

        {/* FOOTER */}
        <p className="loginFooter">© 2026 SigmaGPT. Built for curious minds.</p>
      </div>

      <div className="loginRight">
        <div className="loginFormContainer">
          <p className="formEyebrow">WELCOME BACK</p>

          <h2>Let's get you in.</h2>

          <p className="formSubtitle">
            Sign in to continue your conversations.
          </p>

          <button
            className="googleLogin"
            onClick={handleGoogleLogin}
            type="button"
          >
            <i className="fa-brands fa-google"></i>
            Continue with Google
          </button>

          <div className="formDivider">
            <span>OR CONTINUE WITH EMAIL</span>
          </div>

          <form onSubmit={handleLogin}>
            <label>Email address</label>

            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <div className="passwordContainer">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <span
                className="passwordToggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                <i
                  className={
                    showPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"
                  }
                ></i>
              </span>
            </div>

            {error && <p className="loginError">{error}</p>}

            <button type="submit" className="loginButton" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
              <span>→</span>
            </button>
          </form>

          <p className="signupPrompt">
            Don't have an account?{" "}
            <span onClick={() => navigate("/signup")}>Sign up</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
