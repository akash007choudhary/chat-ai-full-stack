import { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./Login.css";

function Signup() {
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // SIGNUP FUNCTION
  const handleSignup = async (e) => {
    e.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/auth/signup", {
        method: "POST",
        credentials: "include",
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

      if (!response.ok) {
        setError(data.message || "Signup failed");
        return;
      }

      if (data.user) {
        setUser(data.user);
        navigate("/");
      } else {
        navigate("/login");
      }
    } catch (err) {
      console.log(err);
      setError("Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  // GOOGLE SIGNUP
  const handleGoogleSignup = () => {
    window.location.href = "http://localhost:3000/api/auth/google";
  };

  // MOUSE FOLLOWING CIRCLE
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
      {/* LEFT SECTION - SAME AS LOGIN */}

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

        {/* ANIMATED CIRCLE */}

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

      {/* RIGHT SECTION - SIGNUP FORM */}

      <div className="loginRight signupRight">
        <div className="loginFormContainer signupFormContainer ">
          <p className="formEyebrow">GET STARTED</p>

          <h2>Create Account</h2>

          <p className="formSubtitle">Sign up to get started with SigmaGPT.</p>

          {/* GOOGLE SIGNUP */}

          <button
            className="googleLogin"
            onClick={handleGoogleSignup}
            type="button"
          >
            <i className="fa-brands fa-google"></i>
            Continue with Google
          </button>

          <div className="formDivider">
            <span>OR SIGN UP WITH EMAIL</span>
          </div>

          {/* SIGNUP FORM */}

          <form onSubmit={handleSignup}>
            <label>Full Name</label>

            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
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

            <label>Confirm Password</label>

            <div className="passwordContainer">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              <span
                className="passwordToggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <i
                  className={
                    showConfirmPassword
                      ? "fa-solid fa-eye-slash"
                      : "fa-solid fa-eye"
                  }
                ></i>
              </span>
            </div>

            {error && <p className="loginError">{error}</p>}

            <button type="submit" className="loginButton" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"}

              <span>→</span>
            </button>
          </form>

          {/* LOGIN NAVIGATION */}

          <p className="signupPrompt">
            Already have an account?{" "}
            <span onClick={() => navigate("/login")}>Sign in</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
