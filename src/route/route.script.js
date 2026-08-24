// Summary
import SummaryIndex from "../page/dasboard/summary/chart/SummaryIndex.component";
import ActivityLogIndex from "../page/dasboard/summary/activity_log/Index.component";

// User
import AccountForm from "../page/dasboard/user/account/Form.component";
import AccountIndex from "../page/dasboard/user/account/Index.component";
import GroupIndex from "../page/dasboard/user/group/Index.component";
import GroupForm from "../page/dasboard/user/group/Form.component";

// Account
import MyAccountIndex from "../page/dasboard/account/Index.component";

// Mainatain
import MaintainPage from "../page/maintain/maintain.component";

// Log
import IndexAccountLog from "../page/dasboard/summary/activity_log/Index.component";

// Home
import IndexSummary from "../page/dasboard/summary/chart/SummaryIndex.component";

//Company

import IndexCompany from "../page/dasboard/business/index.component";
import IndexActivateLicenseKey from "../page/dasboard/business/ActivateLinces";
import IndexBusinessAll from "../page/dasboard/business/BusinessAll";


// Schedule
import IndexSchedule from "../page/dasboard/schedule/Index.component";
import FormSchedule from "../page/dasboard/schedule/Form.component";
import IndexBoardSchedule  from "../page/dasboard/board_schedule/Index.component"
import IndexBoardMultiple  from "../page/dasboard/multi_board/Index.component"


// License
import IndexLicnseKey  from "../page/dasboard/license/Index.component"


//Icon
import { GrLicense } from "react-icons/gr";
import { MdSplitscreen } from "react-icons/md";
import { CiLink } from "react-icons/ci";
import { SlCalender } from "react-icons/sl";
import { MdOutlineCastForEducation } from "react-icons/md";
import { MdOutlineClass } from "react-icons/md";
import { SiGoogleclassroom } from "react-icons/si";
import { BiBuilding } from "react-icons/bi";
import { BsFillBuildingsFill } from "react-icons/bs";
import { FaBuilding } from "react-icons/fa";
import { ImParagraphRight } from "react-icons/im";
import { IoIosBook } from "react-icons/io";
import { GiTeacher } from "react-icons/gi";
import { MdClass } from "react-icons/md";
import { LuBookOpenCheck } from "react-icons/lu";
import { PiStudentFill } from "react-icons/pi";
import { PiStudentBold } from "react-icons/pi";
import { RxActivityLog } from "react-icons/rx";
import { FaMoneyBillTransfer } from "react-icons/fa6";
import { FaBook } from "react-icons/fa6";
import { MdAccountBalance } from "react-icons/md";
import { BsWindowStack } from "react-icons/bs";
import { CiBank } from "react-icons/ci";
import { BiSolidReport } from "react-icons/bi";
import { MdAccountCircle } from "react-icons/md";
import { FaPeopleGroup } from "react-icons/fa6";
import { LuNotebookPen } from "react-icons/lu";
import { IoBarChartSharp } from "react-icons/io5";
import { MdHistory } from "react-icons/md";
import { MdOutlineAccountTree } from "react-icons/md";
import { MdAccountBalanceWallet } from "react-icons/md";
import { IoIosPeople } from "react-icons/io";
import { MdNoteAlt } from "react-icons/md";
import { TbReport } from "react-icons/tb";
import { GrAccessibility, GrSystem } from "react-icons/gr";
import { FaDatabase } from "react-icons/fa6";
import { LuLogs } from "react-icons/lu";
import { HiMiniBuildingOffice2 } from "react-icons/hi2";
import { MdKey } from "react-icons/md";
import { FaUsersCog } from "react-icons/fa";
//Script
import Auth from "../util/auth";

class RouteScript {
  constructor(prop, setIsLoading) {
    this.prop = prop;
    this.setIsLoading = setIsLoading;
  }

  route() {
    const auth = new Auth();
    const user = auth.getClientLogin()?.data;
    const userRole = {
      id_admin: "687dc2df144731e0efc41a35",
      id_noter: "68882da272f7b68ef2056dd2",
      is_super_admin: auth.getClientLogin()?.data?.is_super_admin,
    };

    return {
      ...this.route_Summary(auth, userRole, user),
      ...this.route_MGT_Schedule(auth, userRole, user),
      ...this.route_MGT_biz(auth, userRole, user),
    ...this.route_BizLicense(auth, userRole, user),
      ...this.route_MyAccount(auth, userRole, user),
    };
  }

  checkPermission(isSuperAdmin, loginGroupId, userRole) {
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

  modelAdd(
    keyCrudAndIndex,
    dataCrudAndIndex,
    icon,
    indexURL,
    documentName,
    title,
    component,
    breadcurmb,
  ) {
    const resultDataCrubAndIndex = {};
    const addPrepareData = {};

    for (const [action, isActive] of Object.entries(dataCrudAndIndex)) {
      resultDataCrubAndIndex[`${keyCrudAndIndex}_${action}`] = isActive;

      var urlChecker = indexURL;
      var componentCheck = component.index;
      var breadcurmbChecker = breadcurmb.index;
      if (action == "create") {
        urlChecker = indexURL + "/create";
        componentCheck = component.create;
        breadcurmbChecker = breadcurmb.create;
      } else if (action == "edit") {
        urlChecker = indexURL + "/edit/:id";
        componentCheck = component.edit;
        breadcurmbChecker = breadcurmb.edit;
      } else if (action == "view") {
        urlChecker = indexURL + "/view/:id";
        componentCheck = component.view;
        breadcurmbChecker = breadcurmb.view;
      }

      addPrepareData[`${keyCrudAndIndex}_${action}`] = {
        status: resultDataCrubAndIndex[`${keyCrudAndIndex}_${action}`],
        document: documentName,
        url: urlChecker,
        title: title,
        component: componentCheck,
        icon: icon,
        breadcurmb: breadcurmbChecker,
      };
    }

    return {
      model: addPrepareData,
      status: resultDataCrubAndIndex,
    };
  }

  //==================================
 route_BizLicense(auth, userRole, user) {
    const documentName = "biz_license";
    const mainMenuTitle = "License & Users";
    const mainMenuIcon = <GrLicense />;
    const isHiddenMenu = false;

    const routeMGT_Biz = this.modelAdd(
      "biz_mgt_license",
      {
        index: true,
        create: false,
        view: false,
        edit: false,
        delete: false,
      },
      <GrLicense />,
      "/admin/licnese-key",
      documentName,
      "Key",
      {
        index: (
          <IndexLicnseKey auth={auth} setIsGlobalLoading={this.setIsLoading} />
        ),
        create: null,
        edit: null,
        view: null,
      },
      {
        index: [
          { name: mainMenuTitle, path:   "/admin/licnese-key" },
          { name: "Key", path:  null },
         
        ],
        create: [],
        edit: [],
        view: [],
      },
    );





     const routeMGT_Account = this.modelAdd(
      "biz_mgt_account_user",
      {
        index: true,
        create: false,
        view: false,
        edit: false,
        delete: false,
      },
      <FaUsersCog />,
      "/admin/account-user",
      documentName,
      "Users",
      {
        index: (
          <IndexBusinessAll auth={auth} setIsGlobalLoading={this.setIsLoading} />
        ),
        create: null,
        edit: null,
        view: null,
      },
      {
        index: [
          { name: mainMenuTitle, path:    "/admin/account-user" },
          { name: "Account", path:    "/admin/account-user" },
             { name: "Users", path:  null },
         
        ],
        create: [],
        edit: [],
        view: [],
      },
    );


    var status = {
      ...routeMGT_Biz.status,
      ...routeMGT_Account.status
    };

    if(userRole?.is_super_admin){
return {
      biz_license_parent: {
        hidden_menu: isHiddenMenu,
        status: status,
        icon: mainMenuIcon,
        document: documentName,
        title: mainMenuTitle,
        breadcurmb: [],
      },
      ...routeMGT_Biz.model,
      ...routeMGT_Account.model
    };
    }

    
  }







  route_MGT_Schedule(auth, userRole, user) {
    const documentName = "schedule_mgt";
    const mainMenuTitle = "Schedule & Screen";
    const mainMenuIcon = <SlCalender />;
    const isHiddenMenu = false;

    const routeMGT_Schedule = this.modelAdd(
      "schedule_mgt_sch",
      {
        index: true,
        create: true,
        view: true,
        edit: true,
        delete: true,
      },
      <SlCalender />,
      "/admin/schedule",
      documentName,
      "Schedule",
      {
        index: (
          <IndexSchedule auth={auth} setIsGlobalLoading={this.setIsLoading} />
        ),
        create: <FormSchedule mode={"create"} auth={auth} />,
        edit: <FormSchedule mode={"edit"} auth={auth} />,
        view: <FormSchedule mode={"view"} auth={auth} />,
      },
      {
        index: [
          { name: mainMenuTitle, path: "/admin/schedule" },
          { name: "Schedule", path: "/admin/schedule" },
          { name: "List", path:null},
        ],
        create: [
          { name: mainMenuTitle, path: "/admin/schedule" },
          { name: "Schedule", path: "/admin/schedule" },
          { name: "Create", path:null},
        ],
        edit: [
          { name: mainMenuTitle, path: "/admin/schedule" },
          { name: "Schedule", path: "/admin/schedule" },
          { name: "Edit", path:null},
        ],
        view: [
          { name: mainMenuTitle, path: "/admin/schedule" },
          { name: "Schedule", path: "/admin/schedule" },
          { name: "View", path:null},
        ],
      },
    );


        const routeMGT_Board = this.modelAdd(
      "schedule_mgt_board",
      {
        index: true,
        create: false,
        view: false,
        edit: false,
        delete: false,
      },
      <CiLink />,
      "/admin/public-board",
      documentName,
      "Board Schedule",
      {
        index: (
          <IndexBoardSchedule auth={auth} setIsGlobalLoading={this.setIsLoading} />
        ),
        create: null,
        edit: null,
        view: null,
      },
      {
        index: [ 

          { name: mainMenuTitle, path: "/admin/schedule" },
          { name: "Public Board", path: "/admin/schedule" },
          { name: "Link", path:null},
       

        ],
        create: [ ],
        edit: [ ],
        view: [],
      },
    );





          const routeMGT_Multiple = this.modelAdd(
      "schedule_mgt_mutiple",
      {
        index: true,
        create: false,
        view: false,
        edit: false,
        delete: false,
      },
      <MdSplitscreen />,
      "/admin/multiple-screen",
      documentName,
      "Multiple Screen",
      {
        index: (
          <IndexBoardMultiple auth={auth} setIsGlobalLoading={this.setIsLoading} />
        ),
        create: null,
        edit: null,
        view: null,
      },
      {
        index: [ 

          { name: mainMenuTitle, path: "/admin/multiple-screen" },
          { name: "Public Board", path: "/admin/multiple-screen" },
          { name: "Link", path:null},
       

        ],
        create: [ ],
        edit: [ ],
        view: [],
      },
    );



    var status = {
      ...routeMGT_Schedule.status,
      ...routeMGT_Board.status,
      ...routeMGT_Multiple.status
    };

    return {
      schedule_mgt_parent: {
        hidden_menu: isHiddenMenu,
        status: status,
        icon: mainMenuIcon,
        document: documentName,
        title: mainMenuTitle,
        breadcurmb: [],
      },
      ...routeMGT_Schedule.model,
      ...routeMGT_Board.model,
      ...routeMGT_Multiple.model
    };
  }

  route_Summary(auth, userRole, user) {
    const documentName = "summary_mgt";
    const mainMenuTitle = "Dashboard";
    const mainMenuIcon = <FaBuilding />;
    const isHiddenMenu = false;

    const routeMGT_Summary = this.modelAdd(
      "summary_mgt_chart",
      {
        index: true,
        create: false,
        view: false,
        edit: false,
        delete: false,
      },
      <IoBarChartSharp />,
      "/admin/summary",
      documentName,
      "Summary",
      {
        index: (
          <SummaryIndex auth={auth} setIsGlobalLoading={this.setIsLoading} />
        ),
        create: null,
        edit: null,
        view: null,
      },
      {
        index: [
          { name: mainMenuTitle, path: "/admin/summary" },
          { name: "Summary", path: "/admin/summary" },
        ],
        create: [],
        edit: [],
        view: [],
      },
    );

    var status = {
      ...routeMGT_Summary.status,
    };

    return {
      summary_mgt_parent: {
        hidden_menu: isHiddenMenu,
        status: status,
        icon: mainMenuIcon,
        document: documentName,
        title: mainMenuTitle,
        breadcurmb: [],
      },
      ...routeMGT_Summary.model,
    };
  }

  route_MGT_biz(auth, userRole, user) {
    const documentName = "biz_mgt";
    const mainMenuTitle = "Business Managament";
    const mainMenuIcon = <FaBuilding />;
    const isHiddenMenu = false;

    const routeMGT_Biz = this.modelAdd(
      "biz_mgt_business",
      {
        index: true,
        create: false,
        view: false,
        edit: false,
        delete: false,
      },
      <BsFillBuildingsFill />,
      "/admin/biz",
      documentName,
      "Information",
      {
        index: (
          <IndexCompany auth={auth} setIsGlobalLoading={this.setIsLoading} />
        ),
        create: null,
        edit: null,
        view: null,
      },
      {
        index: [
          { name: mainMenuTitle, path: "/admin/biz" },
          { name: "Information", path: "/admin/biz" },
          { name: "Edit/View", path: "/admin/biz" },
        ],
        create: [],
        edit: [],
        view: [],
      },
    );

    const routeMGT_Activate = this.modelAdd(
      "biz_mgt_activate",
      {
        index: true,
        create: false,
        view: false,
        edit: false,
        delete: false,
      },
      <MdKey />,
      "/admin/activate-license",
      documentName,
      "License Key",
      {
        index: (
          <IndexActivateLicenseKey auth={auth} setIsGlobalLoading={this.setIsLoading} />
        ),
        create: null,
        edit: null,
        view: null,
      },
      {
        index: [
          { name: mainMenuTitle, path: "/admin/activate-license" },
          { name: "License", path: "/admin/activate-license" },
         { name: "key", path: null },
        
        ],
        create: [],
        edit: [],
        view: [],
      },
    );

    var status = {
      ...routeMGT_Biz.status,
      ...routeMGT_Activate.status
    };

    return {
      biz_mgt_parent: {
        hidden_menu: isHiddenMenu,
        status: status,
        icon: mainMenuIcon,
        document: documentName,
        title: mainMenuTitle,
        breadcurmb: [],
      },
      ...routeMGT_Biz.model,
      ...routeMGT_Activate.model
    };
  }

  route_User(auth, userRole, user) {
    var status = {
      user_group_index: false,
      user_group_create: false,
      user_group_edit: false,
      user_group_view: false,
      user_group_delete: false,
      user_account_index: this.checkPermission(
        userRole?.is_super_admin,
        user?.group_user_id,
        userRole,
      ),
      user_account_create: this.checkPermission(
        userRole?.is_super_admin,
        user?.group_user_id,
        userRole,
      ),
      user_account_edit: this.checkPermission(
        userRole?.is_super_admin,
        user?.group_user_id,
        userRole,
      ),
      user_account_view: this.checkPermission(
        userRole?.is_super_admin,
        user?.group_user_id,
        userRole,
      ),
      user_account_delete: this.checkPermission(
        userRole?.is_super_admin,
        user?.group_user_id,
        userRole,
      ),
    };

    return {
      user_group_parent: {
        hidden_menu: false,
        status: status,
        icon: <GrSystem />,
        document: "user",
        title: "គ្រប់គ្រងកម្មវិធី",
        breadcurmb: [],
      },
      user_group_index: {
        status: status.user_group_index,
        document: "user",
        url: "/admin/user/group",
        title: "កំណត់សិទ្ធប្រើប្រាស់",
        component: <GroupIndex auth={auth} />,
        icon: <FaPeopleGroup />,
        breadcurmb: [
          { name: "គ្រប់គ្រងកម្មវិធី", path: "/admin/user/group" },
          { name: "កំណត់សិទ្ធប្រើប្រាស់", path: "/admin/user/group" },
          { name: "បញ្ជី", path: null },
        ],
      },
      user_group_create: {
        status: status.user_group_create,
        document: "user",
        url: "/admin/user/group/create",
        title: "គ្រប់គ្រងកម្មវិធី",
        component: <GroupForm mode={"create"} auth={auth} />,
        icon: <MdAccountCircle />,
        breadcurmb: [
          { name: "Account", path: "/admin/user/group" },
          { name: "កំណត់សិទ្ធប្រើប្រាស់", path: "/admin/user/group" },
          { name: "បង្កើត", path: null },
        ],
      },
      user_group_edit: {
        status: status.user_group_edit,
        document: "user",
        url: "/admin/user/group/edit/:id",
        title: "គ្រប់គ្រងកម្មវិធី",
        component: <GroupForm mode={"edit"} auth={auth} />,
        icon: <MdAccountCircle />,
        breadcurmb: [
          { name: "គ្រប់គ្រងកម្មវិធី", path: "/admin/user/group" },
          { name: "កំណត់សិទ្ធប្រើប្រាស់", path: "/admin/user/group" },
          { name: "កែប្រែ", path: null },
        ],
      },
      user_group_view: {
        status: status.user_group_view,
        document: "user",
        url: "/admin/user/group/view/:id",
        title: "គ្រប់គ្រងកម្មវិធី",
        component: <GroupForm mode={"view"} auth={auth} />,
        icon: <MdAccountCircle />,
        breadcurmb: [
          { name: "គ្រប់គ្រងកម្មវិធី", path: "/admin/user/group" },
          { name: "កំណត់សិទ្ធប្រើប្រាស់", path: "/admin/user/group" },
          { name: "ពិនិត្យ", path: null },
        ],
      },
      user_group_delete: {
        status: status.user_group_delete,
        document: "user",
        breadcurmb: [],
      },
      user_account_index: {
        status: status.user_account_index,
        document: "user",
        url: "/admin/user/account",
        title: "គណនីប្រើប្រាស់",
        component: <AccountIndex auth={auth} />,
        icon: <MdAccountCircle />,
        breadcurmb: [
          { name: "គ្រប់គ្រងកម្មវិធី", path: "/admin/user/account" },
          { name: "គណនីអ្នកប្រើប្រាស់", path: "/admin/user/account" },
          { name: "បញ្ជី", path: null },
        ],
      },
      user_account_create: {
        status: status.user_account_create,
        document: "user",
        url: "/admin/user/account/create",
        title: "គ្រប់គ្រងកម្មវិធី",
        component: <AccountForm mode={"create"} auth={auth} />,
        icon: <MdAccountCircle />,
        breadcurmb: [
          { name: "គ្រប់គ្រងកម្មវិធី", path: "/admin/user/account" },
          { name: "គណនីអ្នកប្រើប្រាស់", path: "/admin/user/account" },
          { name: "បង្កើត", path: null },
        ],
      },
      user_account_edit: {
        status: status.user_account_edit,
        document: "user",
        url: "/admin/user/account/edit/:id",
        title: "គ្រប់គ្រងកម្មវិធី",
        component: <AccountForm mode={"edit"} auth={auth} />,
        icon: <MdAccountCircle />,
        breadcurmb: [
          { name: "គ្រប់គ្រងកម្មវិធី", path: "/admin/user/account/create" },
          { name: "គណនីអ្នកប្រើប្រាស់", path: "/admin/user/account/create" },
          { name: "កែប្រែ", path: null },
        ],
      },
      user_account_view: {
        status: status.user_account_view,
        document: "user",
        url: "/admin/user/account/view/:id",
        title: "គ្រប់គ្រងកម្មវិធី",
        component: <AccountForm mode={"view"} auth={auth} />,
        icon: <MdAccountCircle />,
        breadcurmb: [
          { name: "គ្រប់គ្រងកម្មវិធី", path: "/admin/user/account/create" },
          { name: "គណនីអ្នកប្រើប្រាស់", path: "/admin/user/account/create" },
          { name: "ពិនត្យ", path: null },
        ],
      },
      user_account_delete: {
        status: status.user_account_delete,
        document: "user",
        breadcurmb: [],
      },
    };
  }

  route_MyAccount(auth) {
    var status = {
      my_account_index: true,
      account_log_index: true,
      maintain_page_index: true,
    };

    return {
      my_account_parent: {
        hidden_menu: true,
        status: status,
        icon: <IoBarChartSharp />,
        document: "my_account",
        title: "My Account",
        breadcurmb: [],
      },
      my_account_index: {
        status: status.my_account_index,
        document: "my_account",
        url: "/admin/my-account",
        title: "My Account",
        component: <MyAccountIndex auth={auth} />,
        icon: <IoIosPeople />,
        breadcurmb: [
          { name: "My Account", path: "/admin/my-account" },
          { name: "Information", path: null },
        ],
      },

      maintain_page_index: {
        status: status.maintain_page_index,
        document: "my_account",
        url: "/admin/maintanance",
        title: "ថែទាំប្រព័ន្ធ",
        component: <MaintainPage auth={auth} />,
        icon: <IoIosPeople />,
        breadcurmb: [
          { name: "គណនី", path: "/admin/maintanance" },
          { name: "ថែទាំប្រព័ន្ធ", path: null },
        ],
      },

      account_log_index: {
        status: status.account_log_index,
        document: "my_account",
        url: "/admin/activity-log",
        title: "សកម្មភាពក្នុងប្រព័ន្ធ",
        component: (
          <IndexAccountLog auth={auth} setIsGlobalLoading={this.setIsLoading} />
        ),
        icon: <IoIosPeople />,
        breadcurmb: [
          { name: "គណនី", path: "/admin/activity-log" },
          { name: "សកម្មភាពក្នុងប្រព័ន្ធ", path: null },
        ],
      },
    };
  }
}

export default RouteScript;
