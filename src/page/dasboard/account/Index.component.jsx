import React, { useState } from "react";

// ==================================
// Component
import MyAccount from "../account/my_account/Account.component";
import ChangePassword from "../account/my_account/ChangePassword.component";

function Index({ auth }) {
  // ==================================
  // Declaration
  const [activeTab, setactiveTab] = useState("my_account");

  // ==================================
  // View
  return (
    <div
      className="container defualt_White_Shadow_Theme_2 p-0 mt-2 pt-0"
      style={{ borderRadius: "6px" }}
    >
      <div className="row m-0 p-0">
        <div className="col-md-12 m-0 p-0">
          <ul
            className="nav nav-tabs"
            style={{
              backgroundColor: "whitesmoke",
              borderColor: "whitesmoke",
            }}
          >
            <li className="nav-item">
              <a
                style={{
                  color: activeTab === "my_account" ? "black" : "darkblue",
                  borderColor:
                    activeTab === "my_account" ? "white" : "whitesmoke",
                  borderRadius: "0px",
                }}
                className={`nav-link ${
                  activeTab === "my_account" ? "active" : ""
                }`}
                onClick={() => setactiveTab("my_account")}
                href="#"
              >
                My Account
              </a>
            </li>
            <li className="nav-item">
              <a
                style={{
                  color: activeTab === "expense" ? "black" : "darkblue",
                  borderColor: activeTab === "expense" ? "white" : "whitesmoke",
                  borderRadius: "0px",
                }}
                className={`nav-link ${
                  activeTab === "expense" ? "active" : ""
                }`}
                onClick={() => setactiveTab("expense")}
                href="#"
              >
                Change Password
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="row m-0 p-0 mb-3">
        <div className="col-md-12">
          {activeTab === "my_account" ? (
            <MyAccount mode={"edit"} auth={auth} />
          ) : (
            <ChangePassword mode={"edit"} auth={auth} />
          )}
        </div>
      </div>
    </div>
  );
}

export default Index;