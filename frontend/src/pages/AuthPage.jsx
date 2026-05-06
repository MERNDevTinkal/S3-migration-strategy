import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearAuthError, loginUser, signupUser } from "../store/slices/authSlice";

const AuthPage = ({ mode }) => {
  const isSignup = mode === "signup";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const onChange = (event) => {
    if (error) {
      dispatch(clearAuthError());
    }

    setForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value
    }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();

    const action = isSignup
      ? signupUser({ name: form.name, email: form.email, password: form.password })
      : loginUser({ email: form.email, password: form.password });

    const result = await dispatch(action);
    if (!result.error) {
      navigate("/");
    }
  };

  return (
    <div className="card auth-card">
      <h1>{isSignup ? "Signup" : "Login"}</h1>
      <form onSubmit={onSubmit} className="form-grid">
        {isSignup && (
          <label>
            Name
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={onChange}
              required
              minLength={2}
            />
          </label>
        )}
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={onChange} required />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={onChange}
            required
            minLength={6}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : isSignup ? "Create Account" : "Login"}
        </button>
      </form>
      {isSignup ? (
        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      ) : (
        <p>
          New here? <Link to="/signup">Signup</Link>
        </p>
      )}
    </div>
  );
};

export default AuthPage;
