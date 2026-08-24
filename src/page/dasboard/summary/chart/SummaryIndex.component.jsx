import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

// Component
import Loading from "../../../../component/Loading/Loading.component";
import RowBreaker from "../../../../component/Boostramp/RowBreaker.component";
import SwalToast from "../../../../component/SwalToast/SwalToast.js";
import { getAllRequest, getByIdRequest } from "../../../../util/request_api";

// Icon
import {
  FaUsers,
  FaChalkboardTeacher,
  FaBookOpen,
  FaChartLine,
  FaTrophy,
  FaGraduationCap,
  FaCalendarAlt,
  FaClock,
  FaExternalLinkAlt,
  FaCopy,
  FaPlay,
  FaPause,
  FaList,
  FaKey,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationTriangle,
} from "react-icons/fa";
import { MdDashboard } from "react-icons/md";

// Colors
const COLORS = [
  "#0dc25e",
  "#02a33d",
  "#004a0f",
  "#4ade80",
  "#86efac",
  "#fbbf24",
  "#f59e0b",
  "#ef4444",
  "#3b82f6",
  "#8b5cf6",
];

// Font family
const fontFamily = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

function SummaryIndex({ auth }) {
  const swalToast = new SwalToast();
  const [summaryData, setSummaryData] = useState({
    totalBoards: 0,
    totalScreens: 0,
    activeBoards: 0,
    upcomingSchedules: [],
    recentBoards: [],
    screenTypeDistribution: [],
    statusDistribution: [],
    boardActivity: [],
  });
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [selectedBoard, setSelectedBoard] = useState(null);
  const [showBoardPreview, setShowBoardPreview] = useState(false);
  
  // ✅ License state
  const [licenseInfo, setLicenseInfo] = useState({
    hasLicense: false,
    licenseKey: null,
    expireDate: null,
    daysRemaining: 0,
    isExpired: false,
    isTrial: false,
  });

  const access_token = auth?.getClientLogin()?.data?.access_token;
  const api = `${process.env.REACT_APP_API_HOST}/api/admin/multiboard`;
  const business = auth?.getClientLogin()?.data?.biz;

  useEffect(() => {
    fetchDashboardData();
    fetchLicenseInfo();
  }, []);

  // ✅ Fetch license info from business
  const fetchLicenseInfo = () => {
    if (!business) {
      // No business found - show trial mode (permanent)
      setLicenseInfo({
        hasLicense: false,
        isTrial: true,
        daysRemaining: 0,
        isExpired: false,
      });
      return;
    }

    const licenseKey = business.license_key_latest;
    const expireDate = business.license_key_expired_date;

    if (licenseKey && expireDate) {
      const now = new Date();
      const expire = new Date(expireDate);
      const daysRemaining = Math.ceil((expire - now) / (1000 * 60 * 60 * 24));
      const isExpired = daysRemaining <= 0;

      setLicenseInfo({
        hasLicense: true,
        licenseKey: licenseKey,
        expireDate: expireDate,
        daysRemaining: daysRemaining > 0 ? daysRemaining : 0,
        isExpired: isExpired,
        isTrial: false,
      });
    } else {
      // No license - show trial mode (permanent)
      setLicenseInfo({
        hasLicense: false,
        isTrial: true,
        daysRemaining: 0,
        isExpired: false,
      });
    }
  };

  const fetchDashboardData = async () => {
    setIsLoadingData(true);
    try {
      // Fetch all multiboards
      const result = await getAllRequest(`${api}-all`, access_token, {});

      if (result?.success) {
        const boards = result.data?.data || [];
        
        // Calculate statistics
        const totalBoards = boards.length;
        const activeBoards = boards.filter(b => b.status === true).length;
        let totalScreens = 0;
        const screenTypeCount = {};
        const statusCount = { active: 0, inactive: 0 };
        
        boards.forEach(board => {
          totalScreens += board.screens?.length || 0;
          
          // Screen type distribution
          const type = board.screen_type || 1;
          screenTypeCount[type] = (screenTypeCount[type] || 0) + 1;
          
          // Status distribution
          if (board.status) {
            statusCount.active++;
          } else {
            statusCount.inactive++;
          }
        });

        // Format screen type distribution
        const screenTypeMap = {
          1: "1 Screen",
          2: "2 Screens",
          3: "2 Screens (V2)",
          4: "3 Screens",
          5: "3 Screens (V2)",
          6: "4 Screens",
        };
        
        const screenTypeDistribution = Object.keys(screenTypeCount).map(key => ({
          name: screenTypeMap[key] || `${key} Screens`,
          value: screenTypeCount[key],
        }));

        const statusDistribution = [
          { name: "Active", value: statusCount.active },
          { name: "Inactive", value: statusCount.inactive },
        ];

        // Get recent boards (last 5 created)
        const recentBoards = [...boards]
          .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
          .slice(0, 5);

        // Get board activity (last 7 days)
        const today = new Date();
        const boardActivity = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dayStr = date.toLocaleDateString('en-US', { weekday: 'short' });
          const dayBoards = boards.filter(b => {
            const created = new Date(b.created_date);
            return created.toDateString() === date.toDateString();
          });
          boardActivity.push({
            name: dayStr,
            boards: dayBoards.length,
          });
        }

        setSummaryData({
          totalBoards,
          totalScreens,
          activeBoards,
          upcomingSchedules: [],
          recentBoards,
          screenTypeDistribution,
          statusDistribution,
          boardActivity,
        });

        // Fetch upcoming schedules
        try {
          const schedulesApi = `${process.env.REACT_APP_API_HOST}/api/admin/schedule-upcoming-all/${business._id || ''}`;
          const schedulesResult = await fetch(schedulesApi);
          const schedulesData = await schedulesResult.json();
          if (schedulesData?.success) {
            setSummaryData(prev => ({
              ...prev,
              upcomingSchedules: schedulesData.data?.slice(0, 5) || [],
            }));
          }
        } catch (e) {
          console.log('No schedules found');
        }
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      swalToast.toastError("Failed to load dashboard data!", 3000);
    } finally {
      setIsLoadingData(false);
    }
  };

  const formatNumber = (num) => {
    return num?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || "0";
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      swalToast.toastSuccess("URL copied to clipboard!", 2000);
    } catch (err) {
      swalToast.toastError("Failed to copy!", 3000);
    }
  };

  const StatCard = ({ icon, title, value, subtitle, color = "#E85D04" }) => (
    <div style={{
      background: "white",
      borderRadius: "12px",
      padding: "20px 24px",
      boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
      border: "1px solid #f0ece8",
      transition: "transform 0.2s",
      cursor: "pointer",
      height: "100%",
    }}
    onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-4px)"}
    onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={{
          width: "48px",
          height: "48px",
          borderRadius: "10px",
          background: `${color}15`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: color,
          fontSize: "22px",
        }}>
          {icon}
        </div>
        <div>
          <div style={{ fontSize: "13px", color: "#8D7A6B", fontFamily: fontFamily, fontWeight: "500" }}>
            {title}
          </div>
          <div style={{ fontSize: "26px", fontWeight: "700", color: "#5D4037", fontFamily: fontFamily }}>
            {formatNumber(value)}
          </div>
          {subtitle && (
            <div style={{ fontSize: "12px", color: "#8D7A6B", fontFamily: fontFamily }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // ✅ License Status Card
  const LicenseStatusCard = () => {
    const { hasLicense, isExpired, daysRemaining, isTrial, licenseKey } = licenseInfo;

    let statusText = "";
    let statusColor = "";
    let icon = null;
    let bgColor = "";

    if (isTrial) {
      statusText = "Trial Mode";
      statusColor = "#FF9800";
      bgColor = "#fff3e0";
      icon = <FaExclamationTriangle style={{ color: "#FF9800", fontSize: "24px" }} />;
    } else if (hasLicense && !isExpired) {
      statusText = `Active (${daysRemaining} days remaining)`;
      statusColor = "#4CAF50";
      bgColor = "#e8f5e9";
      icon = <FaCheckCircle style={{ color: "#4CAF50", fontSize: "24px" }} />;
    } else if (hasLicense && isExpired) {
      statusText = "Expired";
      statusColor = "#e74c3c";
      bgColor = "#fce4ec";
      icon = <FaTimesCircle style={{ color: "#e74c3c", fontSize: "24px" }} />;
    } else {
      statusText = "No License";
      statusColor = "#e74c3c";
      bgColor = "#fce4ec";
      icon = <FaTimesCircle style={{ color: "#e74c3c", fontSize: "24px" }} />;
    }

    return (
      <div style={{
        background: bgColor,
        borderRadius: "12px",
        padding: "16px 24px",
        border: `2px solid ${statusColor}`,
        marginBottom: "20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {icon}
          <div>
            <div style={{ 
              fontWeight: "700", 
              color: "#5D4037", 
              fontSize: "16px",
              fontFamily: fontFamily,
            }}>
              License Status: <span style={{ color: statusColor }}>{statusText}</span>
            </div>
            {licenseKey && (
              <div style={{ fontSize: "12px", color: "#8D7A6B", fontFamily: fontFamily, marginTop: "2px" }}>
                <FaKey style={{ marginRight: "4px", fontSize: "10px" }} />
                Key: {licenseKey}
              </div>
            )}
            {isTrial && (
              <div style={{ fontSize: "12px", color: "#8D7A6B", fontFamily: fontFamily, marginTop: "2px" }}>
                Upgrade to a full license to unlock all features
              </div>
            )}
          </div>
        </div>
        {(!hasLicense || isExpired) && (
          <a 
            href="/admin/activate-license"
            style={{
              background: "linear-gradient(135deg, #E85D04, #CC4400)",
              color: "#fff",
              padding: "8px 20px",
              borderRadius: "6px",
              textDecoration: "none",
              fontWeight: "600",
              fontSize: "14px",
              fontFamily: fontFamily,
              transition: "transform 0.2s",
              display: "inline-block",
            }}
            onMouseEnter={(e) => e.target.style.transform = "scale(1.05)"}
            onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
          >
            {isTrial ? "Activate License" : "Renew License"}
          </a>
        )}
        {hasLicense && !isExpired && (
          <div style={{ fontSize: "13px", color: "#8D7A6B", fontFamily: fontFamily }}>
            <FaClock style={{ marginRight: "4px" }} />
            Expires on: {new Date(licenseInfo.expireDate).toLocaleDateString()}
          </div>
        )}
      </div>
    );
  };

  if (isLoadingData) {
    return (
      <div className="container defualt_White_Shadow_Theme">
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "400px" }}>
          <Loading is_loading={true} />
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid" style={{ padding: "20px 10px" }}>
      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <h2 style={{
          fontFamily: fontFamily,
          color: "#5D4037",
          fontWeight: "700",
          fontSize: "28px",
          margin: 0,
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}>
          <MdDashboard style={{ color: "#E85D04" }} />
          Dashboard
        </h2>
        <p style={{ color: "#8D7A6B", fontFamily: fontFamily, margin: "4px 0 0" }}>
          Overview of your multi-board system
        </p>
      </div>

      {/* ✅ License Status Card - Added here */}
      <LicenseStatusCard />

      {/* Stats Cards */}
      <div className="row g-3" style={{ marginBottom: "24px" }}>
        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
          <StatCard
            icon={<FaList />}
            title="Total Boards"
            value={summaryData.totalBoards}
            subtitle={`${summaryData.activeBoards} active`}
            color="#E85D04"
          />
        </div>
        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
          <StatCard
            icon={<FaChalkboardTeacher />}
            title="Total Screens"
            value={summaryData.totalScreens}
            subtitle={`Across ${summaryData.totalBoards} boards`}
            color="#2196F3"
          />
        </div>
        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
          <StatCard
            icon={<FaCalendarAlt />}
            title="Upcoming Schedules"
            value={summaryData.upcomingSchedules.length}
            subtitle="Next 5 events"
            color="#4CAF50"
          />
        </div>
        <div className="col-xl-3 col-lg-6 col-md-6 col-sm-12">
          <StatCard
            icon={<FaClock />}
            title="Recent Boards"
            value={summaryData.recentBoards.length}
            subtitle="Created in last 7 days"
            color="#9C27B0"
          />
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-3" style={{ marginBottom: "24px" }}>
        {/* Screen Type Distribution */}
        <div className="col-md-6">
          <div style={{
            background: "white",
            borderRadius: "12px",
            padding: "20px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
            border: "1px solid #f0ece8",
          }}>
            <h4 style={{
              fontFamily: fontFamily,
              color: "#5D4037",
              fontSize: "16px",
              fontWeight: "600",
              marginBottom: "16px",
            }}>
              Screen Type Distribution
            </h4>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={summaryData.screenTypeDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {summaryData.screenTypeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Board Activity */}
        <div className="col-md-6">
          <div style={{
            background: "white",
            borderRadius: "12px",
            padding: "20px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
            border: "1px solid #f0ece8",
          }}>
            <h4 style={{
              fontFamily: fontFamily,
              color: "#5D4037",
              fontSize: "16px",
              fontWeight: "600",
              marginBottom: "16px",
            }}>
              Board Activity (Last 7 Days)
            </h4>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={summaryData.boardActivity}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="boards" stroke="#E85D04" fill="#E85D04" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Status Distribution & Recent Boards */}
      <div className="row g-3" style={{ marginBottom: "24px" }}>
        <div className="col-md-4">
          <div style={{
            background: "white",
            borderRadius: "12px",
            padding: "20px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
            border: "1px solid #f0ece8",
          }}>
            <h4 style={{
              fontFamily: fontFamily,
              color: "#5D4037",
              fontSize: "16px",
              fontWeight: "600",
              marginBottom: "16px",
            }}>
              Board Status
            </h4>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={summaryData.statusDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill="#E85D04" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-md-8">
          <div style={{
            background: "white",
            borderRadius: "12px",
            padding: "20px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
            border: "1px solid #f0ece8",
          }}>
            <h4 style={{
              fontFamily: fontFamily,
              color: "#5D4037",
              fontSize: "16px",
              fontWeight: "600",
              marginBottom: "16px",
            }}>
              Recent Boards
            </h4>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #f0ece8" }}>
                    <th style={{ textAlign: "left", padding: "8px 12px", color: "#8D7A6B", fontWeight: "600" }}>Name</th>
                    <th style={{ textAlign: "left", padding: "8px 12px", color: "#8D7A6B", fontWeight: "600" }}>Type</th>
                    <th style={{ textAlign: "left", padding: "8px 12px", color: "#8D7A6B", fontWeight: "600" }}>Screens</th>
                    <th style={{ textAlign: "left", padding: "8px 12px", color: "#8D7A6B", fontWeight: "600" }}>Status</th>
                    <th style={{ textAlign: "left", padding: "8px 12px", color: "#8D7A6B", fontWeight: "600" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {summaryData.recentBoards.map((board, index) => (
                    <tr key={board._id} style={{ borderBottom: "1px solid #f0ece8" }}>
                      <td style={{ padding: "8px 12px", color: "#5D4037", fontWeight: "500" }}>{board.name}</td>
                      <td style={{ padding: "8px 12px", color: "#5D4037" }}>Type {board.screen_type}</td>
                      <td style={{ padding: "8px 12px", color: "#5D4037" }}>{board.screens?.length || 0}</td>
                      <td style={{ padding: "8px 12px" }}>
                        <span style={{
                          padding: "3px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "600",
                          background: board.status ? "#4CAF5015" : "#e74c3c15",
                          color: board.status ? "#4CAF50" : "#e74c3c",
                        }}>
                          {board.status ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td style={{ padding: "8px 12px" }}>
                        <a
                          href={`/public/${board.public_url_board}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "#E85D04", textDecoration: "none", marginRight: "8px" }}
                        >
                          <FaExternalLinkAlt size={14} />
                        </a>
                        <button
                          onClick={() => {
                            const url = `${window.location.origin}/public/${board.public_url_board}`;
                            copyToClipboard(url);
                          }}
                          style={{
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                            color: "#2196F3",
                          }}
                        >
                          <FaCopy size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Schedules */}
      <div className="row">
        <div className="col-12">
          <div style={{
            background: "white",
            borderRadius: "12px",
            padding: "20px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
            border: "1px solid #f0ece8",
          }}>
            <h4 style={{
              fontFamily: fontFamily,
              color: "#5D4037",
              fontSize: "16px",
              fontWeight: "600",
              marginBottom: "16px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}>
              <FaCalendarAlt style={{ color: "#E85D04" }} />
              Upcoming Schedules
            </h4>
            {summaryData.upcomingSchedules.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#8D7A6B" }}>
                No upcoming schedules found.
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid #f0ece8" }}>
                      <th style={{ textAlign: "left", padding: "8px 12px", color: "#8D7A6B", fontWeight: "600" }}>Name</th>
                      <th style={{ textAlign: "left", padding: "8px 12px", color: "#8D7A6B", fontWeight: "600" }}>Event Date</th>
                      <th style={{ textAlign: "left", padding: "8px 12px", color: "#8D7A6B", fontWeight: "600" }}>Days Until</th>
                      <th style={{ textAlign: "left", padding: "8px 12px", color: "#8D7A6B", fontWeight: "600" }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summaryData.upcomingSchedules.map((schedule) => (
                      <tr key={schedule._id} style={{ borderBottom: "1px solid #f0ece8" }}>
                        <td style={{ padding: "8px 12px", color: "#5D4037", fontWeight: "500" }}>{schedule.name}</td>
                        <td style={{ padding: "8px 12px", color: "#5D4037" }}>
                          {new Date(schedule.event_date).toLocaleString()}
                        </td>
                        <td style={{ padding: "8px 12px", color: "#5D4037" }}>
                          {schedule.days_until_event || 0} days
                        </td>
                        <td style={{ padding: "8px 12px" }}>
                          <span style={{
                            padding: "3px 12px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "600",
                            background: schedule.days_until_event <= 1 ? "#4CAF5015" : "#FF980015",
                            color: schedule.days_until_event <= 1 ? "#4CAF50" : "#FF9800",
                          }}>
                            {schedule.days_until_event <= 1 ? "Soon" : "Upcoming"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>
        {`
          @media (max-width: 768px) {
            .container-fluid {
              padding: 10px !important;
            }
          }
        `}
      </style>
    </div>
  );
}

// Custom Tooltip component
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: "white",
        padding: "12px 16px",
        borderRadius: "8px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        border: "1px solid #f0f2f5",
        fontFamily: fontFamily,
      }}>
        <p style={{ margin: 0, fontWeight: "bold", color: "#1a3c2a" }}>{label}</p>
        {payload.map((item, idx) => (
          <p key={idx} style={{ margin: "4px 0", color: item.color }}>
            {item.name}: <strong>{item.value}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default SummaryIndex;