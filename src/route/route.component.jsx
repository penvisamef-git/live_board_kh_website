// React
import React, { useState, useEffect } from "react";

// Style
import "./route.style.css";

//Image
import logo from "../asset/logo/logo_white_stroke.png";
import avatar from "../asset/image/avatar.png";

// Script
import { Link } from "react-router-dom";

import { Routes, Route, Navigate, BrowserRouter } from "react-router-dom";
import Auth from "../util/auth";
import Session from "../util/Session";
import RouteScript from "./route.script";

import SampleDB from "../util/sample_database/sampleDB";

// Component
import Login from "../page/login/login.component";
import Loading from "../component/Loading/Loading.component";
import { ToastContainer } from "react-toastify";
import CustomToast from "../component/Toast/CustomToast";
import MenuLeftBar from "./menu_left_bar/menu_left_bar.component";
import Version from "../page/dasboard/version/version.script";
import PublicScheduleViewer from "../page/public/PublicScheduleViewer";

// Icon
import { IoLocation } from "react-icons/io5";
import { IoMdMore } from "react-icons/io";
import { RiMenuFold4Fill } from "react-icons/ri";
import { IoMdArrowDropdown } from "react-icons/io";
import { IoSettingsOutline } from "react-icons/io5";
import { AiOutlineLogout } from "react-icons/ai";
import { AiOutlineMenuFold } from "react-icons/ai";
import { IoMdArrowDropright } from "react-icons/io";
import Swal from "sweetalert2";
import axios from "axios";
import Homepage from "../page/website/Homepage";
import MainBoardAllSchedule from "../page/public/MainBoardAllSchedule";

// ✅ Import getByIdRequest
import { getByIdRequest } from "../util/request_api";

function AppRoutes() {
  //================================================================
  // Declaration
 
  const version = new Version();
  const sampleDB = new SampleDB();
  const apiSessionToken = `${process.env.REACT_APP_API_HOST}/api/${process.env.REACT_APP_VERSION}/admin/auth/session-token`;
  const apiLogout = `${process.env.REACT_APP_API_HOST}/api/${process.env.REACT_APP_VERSION}/admin/auth/logout`;
  const auth = new Auth();
  const customToast = new CustomToast();
  const session = new Session();
  const [openMyAccount, setOpenMyAccount] = useState(false);
  const [menuCollaped, setmenuCollaped] = useState(false);
  const [isLoading, setisLoading] = useState(false);
  
  // ✅ State for business logo
  const [businessLogo, setBusinessLogo] = useState(null);
  const [logoLoaded, setLogoLoaded] = useState(false);
  
  const prop = {
    auth: auth.getClientLogin(),
    session: session.get("ACC"),
  };
  
  // ✅ Pass setIsLoading to RouteScript constructor
  const routeScript = new RouteScript(prop, setisLoading);
  const routeURL = routeScript.route();
  const width_sidebar = 92;
  const width_content = 275;

  const isMobile = window.innerWidth <= 767;

  //================================================================
  // Loading
  useEffect(() => {
    // ✅ Only fetch once on mount
    fetchBusinessLogo();
  }, []);

  // ✅ Fetch business logo from API - ONLY ONCE
  const fetchBusinessLogo = async () => {
    // ✅ Skip if already loaded
    if (logoLoaded) {
      return;
    }
    
    const userData = auth.getClientLogin();
    const businessId = userData?.data?.biz?._id;
    const access_token = userData?.data?.access_token;
    
    if (!businessId || !access_token) {
      setLogoLoaded(true);
      return;
    }

    try {
      const result = await getByIdRequest(
        `${process.env.REACT_APP_API_HOST}/api/admin/business/${businessId}`,
        access_token
      );
      
      if (result?.success && result?.data?.logo) {
        setBusinessLogo(result.data.logo);
      }
    } catch (error) {
      console.error('❌ Error fetching business logo:', error);
    } finally {
      setLogoLoaded(true);
    }
  };

  //================================================================
  // Function
  const routeAuth = () => {
    if (auth.getClientLogin()) {
      return RouteLogin();
    } else {
      return RouteLogOut();
    }
  };

  function RouteLogOut() {
    return (
      <Routes>
        {/* ✅ Public route - No authentication required - MUST BE FIRST */}
        <Route path="/public/*" element={<PublicScheduleViewer />} />
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Homepage />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    );
  }

  function checkPermission(isSuperAdmin, loginGroupId, userRole) {
    if (isSuperAdmin) {
      return true;
    } else {
      if (loginGroupId == userRole?.id_admin) {
        return true;
      } else {
        return false;
      }
    }
  }

function RouteLogin() {
    var listRoute = [];

    //************ Redirect ************
    const user = auth.getClientLogin()?.data;
    const userRole = {
      id_admin: "687dc2df144731e0efc41a35",
      id_noter: "68882da272f7b68ef2056dd2",
      is_super_admin: auth.getClientLogin()?.data?.is_super_admin,
    };

    if (
      checkPermission(userRole?.is_super_admin, user?.group_user_id, userRole)
    ) {
      listRoute.push(
        <Route path="/login" element={<Navigate to={"/admin/summary"} />} />,
      );
      listRoute.push(
        <Route path="/" element={<Navigate to={"/admin/summary"} />} />,
      );
    } else {
      listRoute.push(
        <Route path="/login" element={<Navigate to={"/admin/summary"} />} />,
      );
      listRoute.push(
        <Route path="/" element={<Navigate to={"/admin/summary"} />} />,
      );
    }

    // ✅ Public route - Must be accessible even when logged in
    listRoute.push(
      <Route path="/public/*" element={<PublicScheduleViewer />} />
    );

    //************ Dashboard ************
    Object.values(routeURL).map((row, i) => {
      if (row.status) {
        listRoute.push(
          <Route
            key={i}
            path={row.url}
            element={
              <DashboardLayout
                page={row.component}
                breadcrumb={row.breadcurmb}
              />
            }
          />,
        );
      }
    });

    // ✅ Wildcard redirect - Redirect to home
    listRoute.push(<Route path="*" element={<Navigate to="/" replace />} />);

    return <Routes>{listRoute}</Routes>;
}

  //================================================================
  // Dashboard Layout Component
  function DashboardLayout({ page, breadcrumb }) {
    // ========== BUBBLE BACKGROUND STATE ==========
    const [bubbles, setBubbles] = useState([]);

    const random = (min, max) => Math.random() * (max - min) + min;

    useEffect(() => {
      const bubbleCount = 30;
      const newBubbles = Array.from({ length: bubbleCount }, (_, i) => {
        const size = random(20, 120);
        const left = random(0, 100);
        const duration = random(30, 60);
        const delay = random(0, 25);
        const opacity = random(0.05, 0.2);
        const colors = [
          `radial-gradient(circle at 30% 30%, rgba(135, 206, 250, ${opacity + 0.05}), rgba(0, 105, 180, ${opacity}))`,
          `radial-gradient(circle at 70% 20%, rgba(100, 149, 237, ${opacity + 0.05}), rgba(25, 25, 112, ${opacity}))`,
          `radial-gradient(circle at 40% 60%, rgba(70, 130, 200, ${opacity + 0.05}), rgba(0, 0, 139, ${opacity}))`,
          `radial-gradient(circle at 60% 40%, rgba(173, 216, 230, ${opacity + 0.1}), rgba(0, 0, 205, ${opacity}))`,
        ];
        return {
          id: i,
          size,
          left,
          duration,
          delay,
          background: colors[Math.floor(Math.random() * colors.length)],
          opacity,
        };
      });
      setBubbles(newBubbles);
    }, []);

    function clickCloseMenuAccount() {
      return () => {
        if (openMyAccount) {
          setOpenMyAccount(!openMyAccount);
        }
      };
    }

    function logout() {
      Swal.fire({
        icon: "warning",
        title: "Logout?",
        text: "Are you sure you want to logout?",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes",
        cancelButtonText: "Cancel",
        reverseButtons: true,
        width: "350px",
      }).then(async (result) => {
        if (result.isConfirmed) {
          setisLoading(true);
          try {
            setTimeout(() => {
              auth.removeClientLogin();
              window.location.replace("/");
            }, 1500);
          } catch (error) {
            setTimeout(() => {
              auth.removeClientLogin();
              window.location.replace("/");
            }, 1500);
          }
        }
      });
    }

    return (
      <>
        {/* ====== LOADING OVERLAY - OUTSIDE CONTAINER ====== */}
        <Loading is_loading={isLoading} />

        <div className="dashboard-container">
          {/* Toast Container */}
          <ToastContainer />

          {/* Header */}
          <header
            onClick={clickCloseMenuAccount()}
            className="dashboard-header"
            style={{
              "--sidebar-width-left":
                menuCollaped == false ? width_content + 1 + "px" : "0px",
            }}
          >
            <div>
              <div style={{ display: "flex" }}>
                {menuCollaped == true ? (
                  <RiMenuFold4Fill
                    onClick={() => setmenuCollaped(!menuCollaped)}
                    style={{
                      height: "25px",
                      width: "30px",
                      marginLeft: "10px",
                      cursor: "pointer",
                      color: "#5f2c02",
                    }}
                  />
                ) : (
                  <AiOutlineMenuFold
                    onClick={() => setmenuCollaped(!menuCollaped)}
                    style={{
                      color: "#5f2c02",
                      height: "25px",
                      width: "30px",
                      cursor: "pointer",
                    }}
                  />
                )}

                <div
                  hidden={!menuCollaped}
                  className="text-center header-title"
                >
                  <h6
                    className="moul-regular"
                    style={{
                      marginLeft: "25px",
                      paddingTop: "5px",
                      fontSize: "13px",
                    }}
                  >
                    Live Board KH
                  </h6>
                </div>
              </div>
            </div>

            <div className="account-dropdown">
              <div
                className="account-info"
                onClick={() => setOpenMyAccount(!openMyAccount)}
              >
                <img src={avatar} alt="profile" className="profile-img" />
                <div className="account-labels">
                  <div className="account-name siemreap-bold">
                    {auth?.getClientLogin()?.data?.firstname +
                      " " +
                      auth?.getClientLogin()?.data?.lastname}
                    <br />
                   
                  </div>
                </div>
              </div>

              {openMyAccount && (
                <div className="dropdown-menus">
                  <a href={routeURL.my_account_index.url}>
                    <IoSettingsOutline className="icon" />
                    <label style={{ cursor: "pointer" }}>Change</label>
                  </a>
                  <button onClick={() => logout()}>
                    <AiOutlineLogout className="icon" />
                    <label style={{ cursor: "pointer" }}>Log Out</label>
                  </button>
                </div>
              )}
            </div>
          </header>

          {/* Right Sidebar */}
          <div className="dashboard-right-menu">
            {/* Commented out sidebar items */}
          </div>

          {/* Left Sidebar and Right Content */}
          <div
            onClick={clickCloseMenuAccount()}
            className="dashboard-main"
            style={{
              "--sidebar-width-content":
                menuCollaped == false
                  ? width_content + 1 + "px"
                  : width_sidebar + 1 + "px",
            }}
          >
            {/* Left Sidebar */}
            <aside
              className={
                isMobile == true
                  ? menuCollaped == true
                    ? "dashboard-sidebar active"
                    : "dashboard-sidebar deactive"
                  : "dashboard-sidebar"
              }
              style={{
                "--width_content": width_content + 10 + "px",
                "--sidebar-width": menuCollaped
                  ? width_sidebar + "px"
                  : width_content + "px",
              }}
            >
              <div
                className="sidebar-header"
                style={{
                  position: "sticky",
                  top: 0,
                  backgroundColor: "white",
                  zIndex: 10,
                  boxShadow: "0px 2px 6px rgba(0, 0, 0, 0.04)",
                }}
              >
                {/* ✅ Show business logo if exists, otherwise show default logo */}
                {businessLogo ? (
                  <img
                    onClick={() => window.location = "/admin/summary"}
                    src={businessLogo}
                    style={{
                      cursor: 'pointer',
                      width: "100%",
                      height: menuCollaped ? "60px" : "100px",
                      objectFit: "contain",
                      padding: menuCollaped ? "15px" : undefined,
                      marginTop: !menuCollaped ? "5px" : "43px",
                      marginBottom: "-8px",
                    }}
                    alt="Business Logo"
                  />
                ) : (
                  <img
                    onClick={() => window.location = "/admin/summary"}
                    src={logo}
                    style={{
                      cursor: 'pointer',
                      width: "100%",
                      height: menuCollaped ? "60px" : "100px",
                      objectFit: "contain",
                      padding: menuCollaped ? "15px" : undefined,
                      marginTop: !menuCollaped ? "5px" : "43px",
                      marginBottom: "-8px",
                    }}
                    alt="Live Board KH"
                  />
                )}
                <h5
                  style={{
                    color: "#000",
                    paddingTop: "10px",
                    textAlign: "center",
                    width: "100%",
                    marginTop:'10px'
                  }}
                >
                  {menuCollaped == false
                    ? auth?.getClientLogin()?.data?.biz?.name
                    : ""}
                </h5>
              </div>

              <div
                className="sidebar-scroll-content"
                style={{
                  overflowY: "auto",
                  height: "calc(100vh - 140px)",
                  paddingLeft: menuCollaped ? "5px" : undefined,
                  paddingBottom: "50px",
                }}
              >
                <MenuLeftBar
                  event={(e) => {
                    if (isMobile) {
                      setmenuCollaped(!menuCollaped);
                    }
                  }}
                  prop={{
                    route: routeURL,
                    menuCollaped: menuCollaped,
                    isMobile: isMobile,
                  }}
                />
              </div>
            </aside>

            {/* Right Content */}
            <main className="dashboard-content">
              <div className="bubble-background">
                {bubbles.map((bubble) => (
                  <div
                    key={bubble.id}
                    className="bubble"
                    style={{
                      width: `${bubble.size}px`,
                      height: `${bubble.size}px`,
                      left: `${bubble.left}%`,
                      background: bubble.background,
                      opacity: bubble.opacity,
                      animationDuration: `${bubble.duration}s`,
                      animationDelay: `${bubble.delay}s`,
                    }}
                  />
                ))}
              </div>

              <div className="content-inner">
                <div
                  style={{
                    paddingTop: "100px",
                    paddingBottom: "100px",
                    color: 'black'
                  }}
                >
                  {page}
                </div>
              </div>
            </main>
          </div>

          {/* Breadcrumb */}
          <div
            onClick={clickCloseMenuAccount()}
            className="dashboard-breadcrumb"
            style={{
              zIndex: 10,
              "--sidebar-width":
                menuCollaped == true
                  ? width_sidebar + 100 + "px"
                  : width_content + 1 + "px",
            }}
          >
            <div className="mt-1" style={{ display: "flex" }}>
              {breadcrumb.map((item, i) => (
                <div key={i} className="breadcrumb-items">
                  <Link
                    to={item.path}
                    className="siemreap-regular"
                    style={{
                      color: i === breadcrumb.length - 1 ? "gray" : "#672903",
                      cursor: "pointer",
                      textDecoration: "none",
                    }}
                  >
                    {item.name}
                  </Link>
                  {i !== breadcrumb.length - 1 && (
                    <span
                      className="siemreap-regular"
                      style={{ margin: "0px 10px" }}
                    >
                      <IoMdArrowDropright />
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <footer
            style={{
              "--sidebar-width":
                menuCollaped == true
                  ? width_sidebar + 1 + "px"
                  : width_content + 1 + "px",
            }}
            onClick={clickCloseMenuAccount()}
            className="dashboard-footer"
          >
            <label style={{ fontSize: "0.7rem", color: "gray" }}>
              @2026 Live Board KH
            </label>
          </footer>
        </div>
      </>
    );
  }

  //================================================================
  // View
  return <BrowserRouter>{routeAuth()}</BrowserRouter>;
}
export default AppRoutes;