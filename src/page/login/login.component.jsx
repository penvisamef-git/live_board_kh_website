// src/website/Login.jsx - CLEANED UP VERSION
import React, { useEffect, useState } from "react";
import { ToastContainer } from "react-toastify";
import { FaUserTie } from "react-icons/fa6";
import { RiLockPasswordFill } from "react-icons/ri";
import { FaEnvelope, FaPhone, FaBuilding } from "react-icons/fa";

// Style
import "./login.style.css";

// Script
import { postRequest } from "../../util/request_api";
import CustomInputHelper from "../../component/Input/CustomInputHelper.script";
import Auth from "../../util/auth";
import SwalToast from "../../component/SwalToast/SwalToast";
import RouteScript from "../../route/route.script";
import Loading from "../../component/Loading/Loading.component";
import CustomInput from "../../component/Input/CustomInput.component";
import RowBreaker from "../../component/Boostramp/RowBreaker.component";
import ColorHelper from "../../util/color";

// Logo
import logo from "../../asset/gif/logo.svg";

function Login() {
  const colorHelper = new ColorHelper();
  const routeScript = new RouteScript();
  const swalToast = new SwalToast();
  const customInputHelper = new CustomInputHelper();
  const auth = new Auth();

  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  // Login Inputs
  const [inputEmail, setInputEmail] = useState({
    title: "Email Address",
    id: "email",
    required: true,
    is_correct: true,
    type: "email",
    icon: <FaUserTie />,
    error: "Please enter your email!",
    value: "",
  });

  const [inputPassword, setInputPassword] = useState({
    title: "Password",
    id: "password",
    required: true,
    is_correct: true,
    type: "password",
    icon: <RiLockPasswordFill />,
    error: "Please enter your password!",
    value: "",
  });

  // Sign Up Inputs
  const [signUpFirstName, setSignUpFirstName] = useState({
    title: "First Name",
    id: "firstName",
    required: true,
    is_correct: true,
    type: "text",
    icon: <FaUserTie />,
    error: "Please enter your first name!",
    value: "",
  });

  const [signUpLastName, setSignUpLastName] = useState({
    title: "Last Name",
    id: "lastName",
    required: true,
    is_correct: true,
    type: "text",
    icon: <FaUserTie />,
    error: "Please enter your last name!",
    value: "",
  });

  // ✅ REMOVED: signUpMail - was duplicate and causing issues

  const [signUpEmail, setSignUpEmail] = useState({
    title: "Email Address",
    id: "signUpEmail",
    required: true,
    is_correct: true,
    type: "email", // ✅ This is email type
    icon: <FaEnvelope />,
    error: "Please enter a valid email!",
    value: "",
  });

  const [signUpContact, setSignUpContact] = useState({
    title: "Contact Number",
    id: "signUpContact",
    required: true,
    is_correct: true,
    type: "text",
    icon: <FaPhone />,
    error: "Please enter your contact number!",
    value: "",
  });

  const [signUpOrganization, setSignUpOrganization] = useState({
    title: "Organization",
    id: "signUpOrganization",
    required: true,
    is_correct: true,
    type: "text",
    icon: <FaBuilding />,
    error: "Please enter your organization!",
    value: "",
  });

  const [signUpPassword, setSignUpPassword] = useState({
    title: "Password",
    id: "signUpPassword",
    required: true,
    is_correct: true,
    type: "password",
    icon: <RiLockPasswordFill />,
    error: "Password must be at least 8 characters!",
    value: "",
  });

  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState({
    title: "Confirm Password",
    id: "confirmPassword",
    required: true,
    is_correct: true,
    type: "password",
    icon: <RiLockPasswordFill />,
    error: "Passwords do not match!",
    value: "",
  });

  useEffect(() => {
    document.title = "Login - Live Board KH";
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    var data = customInputHelper.formValidation([
      { i: inputEmail, s: setInputEmail },
      { i: inputPassword, s: setInputPassword },
    ]);

    if (data.status) {
      authValidation(data);
    }
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    var data = customInputHelper.formValidation([
      { i: signUpFirstName, s: setSignUpFirstName },
      { i: signUpLastName, s: setSignUpLastName },
      { i: signUpEmail, s: setSignUpEmail },
      { i: signUpContact, s: setSignUpContact },
      { i: signUpOrganization, s: setSignUpOrganization },
      { i: signUpPassword, s: setSignUpPassword },
      { i: signUpConfirmPassword, s: setSignUpConfirmPassword },
    ]);

    if (data.status) {
      // Check if passwords match
      if (data.objectData.signUpPassword !== data.objectData.confirmPassword) {
        swalToast.toastError("Passwords do not match!", 3000);
        setSignUpConfirmPassword({
          ...signUpConfirmPassword,
          is_correct: false,
          error: "Passwords do not match!",
        });
        return;
      }

      // Check password strength (at least 8 characters)
      if (data.objectData.signUpPassword.length < 8) {
        swalToast.toastError("Password must be at least 8 characters!", 3000);
        setSignUpPassword({
          ...signUpPassword,
          is_correct: false,
          error: "Password must be at least 8 characters!",
        });
        return;
      }

      registerUser(data);
    }
  };

  async function authValidation(dataValidation) {
    setIsLoading(true);
    const data = {
      email: dataValidation.objectData.email,
      password: dataValidation.objectData.password,
    };

    try {
      const res = await postRequest(
        `${process.env.REACT_APP_API_HOST}/api/admin/auth/login`,
        data,
      );

      if (res?.success) {
        const loggedData = res;
        

  
        auth.setClientLogin(loggedData?.data);

     

        setTimeout(() => {
          window.location.href = "/admin/summary";
        }, 3000);
      } else {
        setIsLoading(false);
        swalToast.toastError("Invalid email or password!", 3000);
        invalidInput();
      }
    } catch (err) {
      setIsLoading(false);
      swalToast.toastError("Invalid email or password!", 3000);
      invalidInput();
    }
  }

  async function registerUser(dataValidation) {
    setIsLoading(true);

    // Prepare data for API - matching your backend schema
    const data = {
      firstname: dataValidation.objectData.firstName || "User",
      lastname: dataValidation.objectData.lastName || "User",
      email: dataValidation.objectData.signUpEmail,
      password: dataValidation.objectData.signUpPassword,
      contact: dataValidation.objectData.signUpContact || "N/A",
      organization: dataValidation.objectData.signUpOrganization || "N/A",
      job_title: "N/A",
      group_user_id: null,
      can_login_in_app: true,
      status: true,
      note: "Registered via public signup",
    };

    try {
      const res = await postRequest(
        `${process.env.REACT_APP_API_HOST}/api/admin/users-with-no-auth`,
        data,
      );

      const dataBiz = {
        name: dataValidation.objectData.signUpOrganization || "N/A",
        user_id: res?.data?.data?._id,
        contact: dataValidation.objectData.signUpContact || "N/A",
        address: "",
        logo: "",
        description: "",
        website: "",
      };

      // Create a biz
      const resBiz = await postRequest(
        `${process.env.REACT_APP_API_HOST}/api/admin/business-with-no-auth`,
        dataBiz,
      );

      if (resBiz?.success) {
        swalToast.toastSuccess(
          "Account created successfully! Please login.",
          3000,
        );
        setIsSignUp(false);
        // Pre-fill email field for login
        setInputEmail({
          ...inputEmail,
          value: dataValidation.objectData.signUpEmail,
        });
        resetSignUpForm();
      } else {
        swalToast.toastError(
          res?.message || "Registration failed! Please try again.",
          3000,
        );
      }
    } catch (err) {
      console.error("❌ Registration error:", err);
      console.error("Error response:", err?.response?.data);
      swalToast.toastError(
        err?.response?.data?.message ||
          "Registration failed! Please try again.",
        3000,
      );
    } finally {
      setIsLoading(false);
    }
  }

  function invalidInput() {
    setInputEmail({
      ...inputEmail,
      error: "Please check your email!",
      is_correct: false,
    });
    setInputPassword({
      ...inputPassword,
      error: "Please check your password!",
      is_correct: false,
    });
  }

  function resetSignUpForm() {
    setSignUpFirstName({ ...signUpFirstName, value: "" });
    setSignUpLastName({ ...signUpLastName, value: "" });
    setSignUpEmail({ ...signUpEmail, value: "" });
    setSignUpContact({ ...signUpContact, value: "" });
    setSignUpOrganization({ ...signUpOrganization, value: "" });
    setSignUpPassword({ ...signUpPassword, value: "" });
    setSignUpConfirmPassword({ ...signUpConfirmPassword, value: "" });
  }

  return (
    <div className="login-page-live">
      <div className="login-container-live">
        {/* Left Side - Brand Info */}
        <div className="login-left-live">
          <div className="login-brand-live">
            <img
              src={logo}
              alt="Live Board KH"
              className="brand-logo-live"
              style={{ width: "100%", height: "100px", objectFit: "contain" }}
            />

            <p className="brand-desc-live">
              Schedule display platform for modern businesses. Create, share,
              and showcase your timetables with ease.
            </p>
            <div className="brand-features-live">
              <div className="feature-item-live">
                <span>✓</span> Create unlimited schedules
              </div>
              <div className="feature-item-live">
                <span>✓</span> Generate public URLs instantly
              </div>
              <div className="feature-item-live">
                <span>✓</span> Real-time updates
              </div>
              <div className="feature-item-live">
                <span>✓</span> Analytics & insights
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login/Signup Form */}
        <div className="login-right-live">
          <div className="login-card-live">
            <div className="login-toggle-live">
              <button
                className={`toggle-btn-live ${!isSignUp ? "active" : ""}`}
                onClick={() => setIsSignUp(false)}
              >
                Sign In
              </button>
              <button
                className={`toggle-btn-live ${isSignUp ? "active" : ""}`}
                onClick={() => setIsSignUp(true)}
              >
                Create Account
              </button>
            </div>

            {/* Login Form */}
            {!isSignUp ? (
              <form onSubmit={handleLogin} className="login-form-live">
                <h2 className="form-title-live">Welcome Back</h2>
                <p className="form-subtitle-live">
                  Sign in to manage your schedules
                </p>

                <CustomInput
                  event={(action, e) => {
                    setInputEmail((prev) => ({
                      ...prev,
                      value: e,
                      is_correct: true,
                    }));
                    setInputPassword((prev) => ({
                      ...prev,
                      is_correct: true,
                    }));
                  }}
                  props={{ input: inputEmail }}
                />

                <RowBreaker />

                <CustomInput
                  event={(action, e) => {
                    setInputPassword((prev) => ({
                      ...prev,
                      value: e,
                      is_correct: true,
                    }));
                    setInputEmail((prev) => ({
                      ...prev,
                      is_correct: true,
                    }));
                  }}
                  props={{ input: inputPassword }}
                />

                <div hidden className="form-options-live">
                  <a href="#" className="forgot-link-live">
                    Forgot password?
                  </a>
                </div>

                <br />

                <button type="submit" className="btn-login-live">
                  Sign In
                </button>
              </form>
            ) : (
              // Sign Up Form
              <form onSubmit={handleSignUp} className="login-form-live">
                <h2 className="form-title-live">Create Account</h2>
                <p className="form-subtitle-live">
                  Start managing your schedules today
                </p>

                {/* First Name & Last Name - Side by Side */}
                <div className="form-row-live">
                  <div className="form-col-live">
                    <CustomInput
                      event={(action, e) => {
                        setSignUpFirstName((prev) => ({
                          ...prev,
                          value: e,
                          is_correct: true,
                        }));
                      }}
                      props={{ input: signUpFirstName }}
                    />
                  </div>

                  <RowBreaker />

                  <div className="form-col-live">
                    <CustomInput
                      event={(action, e) => {
                        setSignUpLastName((prev) => ({
                          ...prev,
                          value: e,
                          is_correct: true,
                        }));
                      }}
                      props={{ input: signUpLastName }}
                    />
                  </div>
                </div>

                <RowBreaker />

                <CustomInput
                  event={(action, e) => {
                    setSignUpContact((prev) => ({
                      ...prev,
                      value: e,
                      is_correct: true,
                    }));
                  }}
                  props={{ input: signUpContact }}
                />

                <RowBreaker />

                <CustomInput
                  event={(action, e) => {
                    setSignUpOrganization((prev) => ({
                      ...prev,
                      value: e,
                      is_correct: true,
                    }));
                  }}
                  props={{ input: signUpOrganization }}
                />

                <RowBreaker />

                {/* ✅ Email - Only rendered ONCE with type="email" */}
                <CustomInput
                  event={(action, e) => {
                    setSignUpEmail((prev) => ({
                      ...prev,
                      value: e,
                      is_correct: true,
                    }));
                  }}
                  props={{ input: signUpEmail }}
                />

                <RowBreaker />

                <CustomInput
                  event={(action, e) => {
                    setSignUpPassword((prev) => ({
                      ...prev,
                      value: e,
                      is_correct: true,
                    }));
                  }}
                  props={{ input: signUpPassword }}
                />

                <RowBreaker />

                <CustomInput
                  event={(action, e) => {
                    setSignUpConfirmPassword((prev) => ({
                      ...prev,
                      value: e,
                      is_correct: true,
                    }));
                  }}
                  props={{ input: signUpConfirmPassword }}
                />

                <RowBreaker />

                <button type="submit" className="btn-login-live">
                  Create Account
                </button>

                <p className="terms-live">
                  By creating an account, you agree to our
                  <a href="#"> Terms of Service</a> and{" "}
                  <a href="#">Privacy Policy</a>
                </p>
              </form>
            )}
          </div>

          <div className="login-footer-live">
            <span>© 2026 Live Board KH. Built with ❤️ in Cambodia</span>
          </div>
        </div>
      </div>

      <ToastContainer />
      <Loading is_loading={isLoading} />
    </div>
  );
}

export default Login;
