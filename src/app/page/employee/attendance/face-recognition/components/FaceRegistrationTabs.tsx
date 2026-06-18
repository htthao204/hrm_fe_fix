// components/FaceRegistrationTabs.tsx
import { Tabs, Tab, Card, CardContent } from "@mui/material";
import { Person, Groups } from "@mui/icons-material";

interface Props {
  activeTab: number;
  onChange: (e: React.SyntheticEvent, value: number) => void;
  showAdminTab: boolean;
}

const FaceRegistrationTabs: React.FC<Props> = ({
  activeTab,
  onChange,
  showAdminTab,
}) => {
  return (
    <Card sx={{ mb: 3 }}>
      <CardContent sx={{ p: 0 }}>
        <Tabs
          value={activeTab}
          onChange={onChange}
          variant={showAdminTab ? "fullWidth" : "standard"}
        >
          <Tab icon={<Person />} label="Tự đăng ký" iconPosition="start" />
          {showAdminTab && (
            <Tab
              icon={<Groups />}
              label="Training nhân viên"
              iconPosition="start"
            />
          )}
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default FaceRegistrationTabs;
