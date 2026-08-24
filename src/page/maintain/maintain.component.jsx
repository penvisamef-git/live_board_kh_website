import React from "react";
import "./maintain.style.css";

// Icons
import { FaTools, FaWrench, FaClock, FaEnvelope } from "react-icons/fa";
import { MdConstruction } from "react-icons/md";
import { GiGearHammer } from "react-icons/gi";

function MaintainPage() {
  return (
    <div className="maintain-container" style={{ 
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Animated Background Shapes */}
      <div className="bg-shapes">
        <div className="shape shape-1" style={{
          position: "absolute",
          width: "300px",
          height: "300px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(232, 93, 4, 0.08), transparent 70%)",
          top: "-100px",
          right: "-100px",
          animation: "floatShape 20s ease-in-out infinite"
        }}></div>
        <div className="shape shape-2" style={{
          position: "absolute",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(204, 68, 0, 0.06), transparent 70%)",
          bottom: "-150px",
          left: "-150px",
          animation: "floatShape 25s ease-in-out infinite reverse"
        }}></div>
        <div className="shape shape-3" style={{
          position: "absolute",
          width: "200px",
          height: "200px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255, 140, 51, 0.05), transparent 70%)",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          animation: "pulseShape 15s ease-in-out infinite"
        }}></div>
        <div className="shape shape-4" style={{
          position: "absolute",
          width: "250px",
          height: "250px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(232, 93, 4, 0.04), transparent 70%)",
          top: "20%",
          right: "10%",
          animation: "floatShape 18s ease-in-out infinite 2s"
        }}></div>
      </div>

      {/* Main Content */}
      <div className="maintain-content" style={{ 
        position: "relative",
        zIndex: 2,
        textAlign: "center",
        maxWidth: "800px",
        marginTop: "-50px"
      }}>
        {/* Animated Icon */}
        <div className="icon-wrapper" style={{ position: "relative", display: "inline-block", marginBottom: "30px" }}>
          <div className="icon-circle" style={{
            width: "120px",
            height: "120px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, rgba(204, 68, 0, 0.2), rgba(232, 93, 4, 0.1))",
            border: "2px solid rgba(232, 93, 4, 0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            animation: "pulseIcon 2s ease-in-out infinite"
          }}>
            <MdConstruction className="main-icon" style={{
              fontSize: "60px",
              color: "#E85D04",
              animation: "rotateIcon 8s linear infinite"
            }} />
          </div>
          <div className="icon-rings">
            <span className="ring ring-1" style={{
              position: "absolute",
              top: "-10px",
              left: "-10px",
              right: "-10px",
              bottom: "-10px",
              borderRadius: "50%",
              border: "2px solid rgba(232, 93, 4, 0.15)",
              animation: "ringPulse 3s ease-in-out infinite"
            }}></span>
            <span className="ring ring-2" style={{
              position: "absolute",
              top: "-20px",
              left: "-20px",
              right: "-20px",
              bottom: "-20px",
              borderRadius: "50%",
              border: "2px solid rgba(204, 68, 0, 0.1)",
              animation: "ringPulse 3s ease-in-out infinite 1s"
            }}></span>
            <span className="ring ring-3" style={{
              position: "absolute",
              top: "-30px",
              left: "-30px",
              right: "-30px",
              bottom: "-30px",
              borderRadius: "50%",
              border: "2px solid rgba(255, 140, 51, 0.05)",
              animation: "ringPulse 3s ease-in-out infinite 2s"
            }}></span>
          </div>
        </div>

        {/* Title - Dark Orange */}
        <h1 className="maintain-title" style={{
          fontSize: "48px",
          fontWeight: "800",
          marginBottom: "10px",
          letterSpacing: "2px"
        }}>
          <span className="highlight" style={{
            background: "linear-gradient(135deg, #E85D04, #FF8C33)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
          }}>Under</span>
          <span style={{ color: "#FF8C33" }}> Maintenance</span>
        </h1>

        <br />

        {/* Subtitle - Dark Orange */}
        <p className="maintain-subtitle" style={{
          fontSize: "18px",
          color: "#CC7733",
          lineHeight: "1.8",
          marginBottom: "40px"
        }}>
          We are currently improving our system
          <br />
          to provide you with better service.
        </p>

        {/* Info Cards - Dark Orange Theme */}
        <div className="info-cards" style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "20px",
          marginBottom: "40px"
        }}>
          <div className="info-card" style={{
            background: "rgba(26, 10, 0, 0.6)",
            border: "1px solid rgba(204, 68, 0, 0.15)",
            borderRadius: "16px",
            padding: "25px 20px",
            backdropFilter: "blur(10px)",
            transition: "all 0.3s ease",
            cursor: "default"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "#E85D04";
            e.currentTarget.style.transform = "translateY(-5px)";
            e.currentTarget.style.boxShadow = "0 10px 40px rgba(232, 93, 4, 0.15)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "rgba(204, 68, 0, 0.15)";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}>
            <div className="card-icon" style={{
              fontSize: "32px",
              color: "#E85D04",
              marginBottom: "12px"
            }}>
              <FaClock />
            </div>
            <h3 className="" style={{
              fontSize: "16px",
              fontWeight: "600",
              color: "#FF8C33",
              marginBottom: "6px"
            }}>Estimated Time</h3>
            <p className="" style={{
              fontSize: "14px",
              color: "#CC7733"
            }}>Coming Soon</p>
          </div>

          <div className="info-card" style={{
            background: "rgba(26, 10, 0, 0.6)",
            border: "1px solid rgba(204, 68, 0, 0.15)",
            borderRadius: "16px",
            padding: "25px 20px",
            backdropFilter: "blur(10px)",
            transition: "all 0.3s ease",
            cursor: "default"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "#E85D04";
            e.currentTarget.style.transform = "translateY(-5px)";
            e.currentTarget.style.boxShadow = "0 10px 40px rgba(232, 93, 4, 0.15)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "rgba(204, 68, 0, 0.15)";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}>
            <div className="card-icon" style={{
              fontSize: "32px",
              color: "#E85D04",
              marginBottom: "12px"
            }}>
              <FaTools />
            </div>
            <h3 className="" style={{
              fontSize: "16px",
              fontWeight: "600",
              color: "#FF8C33",
              marginBottom: "6px"
            }}>Updating System</h3>
            <p className="" style={{
              fontSize: "14px",
              color: "#CC7733"
            }}>New Features & Improvements</p>
          </div>

          <div className="info-card" style={{
            background: "rgba(26, 10, 0, 0.6)",
            border: "1px solid rgba(204, 68, 0, 0.15)",
            borderRadius: "16px",
            padding: "25px 20px",
            backdropFilter: "blur(10px)",
            transition: "all 0.3s ease",
            cursor: "default"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "#E85D04";
            e.currentTarget.style.transform = "translateY(-5px)";
            e.currentTarget.style.boxShadow = "0 10px 40px rgba(232, 93, 4, 0.15)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "rgba(204, 68, 0, 0.15)";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}>
            <div className="card-icon" style={{
              fontSize: "32px",
              color: "#E85D04",
              marginBottom: "12px"
            }}>
              <FaEnvelope />
            </div>
            <h3 className="" style={{
              fontSize: "16px",
              fontWeight: "600",
              color: "#FF8C33",
              marginBottom: "6px"
            }}>Contact Us</h3>
            <p className="" style={{
              fontSize: "14px",
              color: "#CC7733"
            }}>support@liveboardkh.com</p>
          </div>
        </div>

        {/* Footer Note - Dark Orange */}
        <p className="footer-note" style={{
          fontSize: "14px",
          color: "#CC7733",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px"
        }}>
          <FaWrench className="small-icon" style={{ color: "#E85D04" }} />
          Sorry for the inconvenience
          <GiGearHammer className="small-icon" style={{ color: "#E85D04" }} />
        </p>
      </div>

      {/* ====== CSS ANIMATIONS ====== */}
      <style>
        {`
          @keyframes floatShape {
            0%, 100% { transform: translate(0, 0) scale(1); }
            33% { transform: translate(30px, -30px) scale(1.1); }
            66% { transform: translate(-20px, 20px) scale(0.9); }
          }
          
          @keyframes pulseShape {
            0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.5; }
            50% { transform: translate(-50%, -50%) scale(1.3); opacity: 0.2; }
          }
          
          @keyframes pulseIcon {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
          
          @keyframes rotateIcon {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          @keyframes ringPulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.1); opacity: 0.3; }
          }
          
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          .maintain-content {
            animation: fadeInUp 0.8s ease-out;
          }
          
          .info-card {
            animation: fadeInUp 0.8s ease-out 0.3s both;
          }
          
          .info-card:nth-child(2) {
            animation-delay: 0.5s;
          }
          
          .info-card:nth-child(3) {
            animation-delay: 0.7s;
          }
        `}
      </style>
    </div>
  );
}

export default MaintainPage;