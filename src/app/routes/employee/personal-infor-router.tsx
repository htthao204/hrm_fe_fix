import ChangePasswordPage from "../../page/personalinfor/change-password/ChangePasswordPage";
import MyProfilePage from "../../page/personalinfor/my-profile/MyProfilePage";
import UpdateAvatarPage from "../../page/personalinfor/update-avatar/UpdateAvatarPage";

export const PersonalInforRoutes = [
  {
    path: "/employee/my-profile",
    element: <MyProfilePage />,
  },
  {
    path: "/employee/update-avatar",
    element: <UpdateAvatarPage />,
  },
  {
    path: "/employee/change-password",
    element: <ChangePasswordPage />,
  },
];
