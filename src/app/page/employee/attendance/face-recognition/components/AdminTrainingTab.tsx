// src/pages/employee/face-registration/components/AdminTrainingTab.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Stepper,
  Step,
  StepLabel,
  CircularProgress,
  Grid,
  Paper,
  Chip,
} from "@mui/material";
import { CameraAlt, CheckCircle, Person } from "@mui/icons-material";
import {
  handleCheckFaceRegistrationStatus,
  handleRegisterMultipleFaces,
} from "../../../../../../api/faceRegistrationApi";
import EmployeeSelection from "./EmployeeSelection";
import FaceRecognitionCamera from "../FaceRecognitionCamera";

interface AdminTrainingTabProps {
  message: any;
  setMessage: (message: any) => void;
}

interface Employee {
  id: string;
  employee_code: string;
  full_name: string;
  department?: string;
  position?: string;
}

const AdminTrainingTab: React.FC<AdminTrainingTabProps> = ({
  message,
  setMessage,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [capturedFiles, setCapturedFiles] = useState<File[]>([]);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState<any>(null);

  const steps = [
    "Chọn nhân viên",
    "Chụp ảnh góc chính diện",
    "Chụp ảnh góc nghiêng trái 15°",
    "Chụp ảnh góc nghiêng phải 15°",
    "Chụp ảnh góc nghiêng trái 30°",
    "Chụp ảnh góc nghiêng phải 30°",
    "Hoàn thành training",
  ];

  // Resize image function
  const resizeImageFile = (file: File, maxSize = 800): Promise<File> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxSize) {
          height = (height / width) * maxSize;
          width = maxSize;
        } else if (height > width && height > maxSize) {
          width = (width / height) * maxSize;
          height = maxSize;
        } else if (width > maxSize) {
          width = height = maxSize;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob((blob) => {
          if (blob) resolve(new File([blob], file.name, { type: file.type }));
        }, file.type);
      };
    });
  };

  useEffect(() => {
    if (selectedEmployee?.id) {
      checkRegistrationStatus();
    }
  }, [selectedEmployee]);

  const checkRegistrationStatus = async () => {
    if (!selectedEmployee?.id) return;
    try {
      const status = await handleCheckFaceRegistrationStatus(
        selectedEmployee.id
      );
      setRegistrationStatus(status);
    } catch (error) {
      console.error("Error checking registration status:", error);
    }
  };

  const handleEmployeeSelect = async (employee: Employee) => {
    setSelectedEmployee(employee);
    setMessage(null);
    setActiveStep(1);
  };

  const openCamera = () => setCameraOpen(true);
  const closeCamera = () => setCameraOpen(false);

  const handleCaptureImage = async (imageData: string, imageFile?: File) => {
    const newImages = [...capturedImages, imageData];
    setCapturedImages(newImages);

    if (imageFile) {
      const resizedFile = await resizeImageFile(imageFile, 800);
      const newFiles = [...capturedFiles, resizedFile];
      setCapturedFiles(newFiles);
    }

    closeCamera();

    // Tự động chuyển step sau khi chụp - cập nhật thành 5 ảnh
    if (newImages.length < 5) {
      setActiveStep((prev) => prev + 1);
    } else {
      setActiveStep(6); // Chuyển đến step hoàn thành
    }
  };

  // Sử dụng batch upload
  const handleUploadAndTrain = async () => {
    if (!selectedEmployee || capturedFiles.length < 5) {
      setMessage({ type: "error", text: "Vui lòng chụp đủ 5 ảnh để training" });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const result = await handleRegisterMultipleFaces(
        selectedEmployee.id,
        capturedFiles
      );

      if (result.success) {
        setMessage({
          type: "success",
          text:
            result.message ||
            `Training thành công ${result.successful_uploads}/${result.total_images} ảnh!`,
        });
        setActiveStep(6); // Chuyển đến step hoàn thành
        checkRegistrationStatus();
      } else {
        if (result.results) {
          const failedUploads = result.results.filter((r) => !r.success);
          const errorDetails = failedUploads
            .map((r) => `${r.filename}: ${r.error || "Upload failed"}`)
            .join(", ");

          setMessage({
            type: "error",
            text: `Training hoàn thành với ${result.successful_uploads}/${result.total_images} ảnh thành công. Lỗi: ${errorDetails}`,
          });
        } else {
          setMessage({
            type: "error",
            text: result.error || "Training khuôn mặt thất bại!",
          });
        }
      }
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Training khuôn mặt thất bại!",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetTraining = () => {
    setSelectedEmployee(null);
    setCapturedImages([]);
    setCapturedFiles([]);
    setActiveStep(0);
    setMessage(null);
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 1:
        return "Nhìn thẳng vào camera, đảm bảo khuôn mặt nằm trong khung và ánh sáng đầy đủ";
      case 2:
        return "Nghiêng đầu sang trái khoảng 15 độ, giữ nguyên vai";
      case 3:
        return "Nghiêng đầu sang phải khoảng 15 độ, giữ nguyên vai";
      case 4:
        return "Nghiêng đầu sang trái khoảng 30 độ, tạo góc rõ rệt hơn";
      case 5:
        return "Nghiêng đầu sang phải khoảng 30 độ, tạo góc rõ rệt hơn";
      case 6:
        return "Xác nhận training với 5 ảnh đã chụp";
      default:
        return "";
    }
  };

  const getStepInstruction = (step: number) => {
    switch (step) {
      case 1:
        return "Chụp ảnh mặt chính diện";
      case 2:
        return "Chụp ảnh nghiêng trái 15°";
      case 3:
        return "Chụp ảnh nghiêng phải 15°";
      case 4:
        return "Chụp ảnh nghiêng trái 30°";
      case 5:
        return "Chụp ảnh nghiêng phải 30°";
      default:
        return "";
    }
  };

  const getImageLabel = (index: number) => {
    switch (index) {
      case 0:
        return "Chính diện";
      case 1:
        return "Nghiêng trái 15°";
      case 2:
        return "Nghiêng phải 15°";
      case 3:
        return "Nghiêng trái 30°";
      case 4:
        return "Nghiêng phải 30°";
      default:
        return `Ảnh ${index + 1}`;
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Chọn nhân viên cần training khuôn mặt
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              Tìm và chọn nhân viên từ danh sách để bắt đầu quá trình chụp 5 ảnh
              khuôn mặt từ nhiều góc độ
            </Typography>
            <EmployeeSelection
              onEmployeeSelect={handleEmployeeSelect}
              actionButtonText="Chọn để training"
            />
          </Box>
        );

      case 1:
      case 2:
      case 3:
      case 4:
      case 5:
        return (
          <Box sx={{ textAlign: "center", width: "100%" }}>
            {selectedEmployee && (
              <Paper sx={{ p: 2, mb: 3, bgcolor: "background.default" }}>
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  mb={1}
                >
                  <Person sx={{ mr: 1, color: "primary.main" }} />
                  <Typography variant="h6">
                    {selectedEmployee.full_name}
                  </Typography>
                  <Chip
                    label={selectedEmployee.employee_code}
                    size="small"
                    sx={{ ml: 1 }}
                  />
                </Box>
                {selectedEmployee.department && (
                  <Typography variant="body2" color="textSecondary">
                    Phòng ban: {selectedEmployee.department}
                  </Typography>
                )}
              </Paper>
            )}

            <Typography variant="h6" gutterBottom>
              Bước {activeStep}: {steps[activeStep]}
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              {getStepContent(activeStep)}
            </Typography>

            <Button
              variant="contained"
              size="large"
              startIcon={<CameraAlt />}
              onClick={openCamera}
              disabled={loading || cameraOpen}
              sx={{ mb: 3 }}
            >
              {getStepInstruction(activeStep)}
            </Button>

            {capturedImages.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography
                  variant="body2"
                  color="textSecondary"
                  sx={{ mb: 2 }}
                >
                  Đã chụp: {capturedImages.length}/5 ảnh
                </Typography>
                <Grid
                  container
                  spacing={1}
                  justifyContent="center"
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(80px, 1fr))",
                    gap: 1,
                    justifyItems: "center",
                  }}
                >
                  {capturedImages.map((image, index) => (
                    <Grid item key={index}>
                      <Paper sx={{ p: 0.5, width: 80, height: 80 }}>
                        <img
                          src={image}
                          alt={`Face ${index + 1}`}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            borderRadius: "4px",
                          }}
                        />
                        <Typography
                          variant="caption"
                          display="block"
                          textAlign="center"
                        >
                          {getImageLabel(index)}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            <Box sx={{ mt: 3, p: 2, bgcolor: "info.light", borderRadius: 1 }}>
              <Typography variant="body2">
                <strong>Hướng dẫn chụp ảnh:</strong>
                <br />• Đảm bảo ánh sáng đủ và không bị ngược sáng
                <br />• Khuôn mặt rõ ràng, không đeo kính râm
                <br />• Mỗi góc chụp cần rõ nét và không bị mờ
                <br />• Chụp đủ 5 góc: chính diện, nghiêng trái 15°, nghiêng
                phải 15°, nghiêng trái 30°, nghiêng phải 30°
              </Typography>
            </Box>
          </Box>
        );

      case 6:
        return (
          <Box sx={{ textAlign: "center", width: "100%" }}>
            <Typography variant="h6" gutterBottom>
              Xác nhận training
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              Kiểm tra 5 ảnh đã chụp và hoàn tất training
            </Typography>

            <Grid
              container
              spacing={2}
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: 2,
                mb: 3,
              }}
            >
              {capturedImages.map((image, index) => (
                <Grid item key={index}>
                  <Paper sx={{ p: 1, textAlign: "center" }}>
                    <img
                      src={image}
                      alt={`Face ${index + 1}`}
                      style={{
                        width: "100%",
                        height: "120px",
                        objectFit: "cover",
                        borderRadius: "4px",
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ mt: 1, fontWeight: "bold" }}
                    >
                      {getImageLabel(index)}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 2,
                justifyContent: "center",
                mb: 3,
              }}
            >
              <Button
                variant="contained"
                onClick={handleUploadAndTrain}
                disabled={loading}
                startIcon={
                  loading ? <CircularProgress size={20} /> : <CheckCircle />
                }
              >
                {loading ? "Đang upload ảnh..." : "Hoàn tất training"}
              </Button>
              <Button
                variant="outlined"
                onClick={() => setActiveStep(1)}
                disabled={loading}
              >
                Chụp lại
              </Button>
            </Box>

            {loading && (
              <Box>
                <Typography variant="body2" color="textSecondary">
                  Đang upload {capturedFiles.length} ảnh lên server...
                </Typography>
              </Box>
            )}
          </Box>
        );

      case 7:
        return (
          <Box sx={{ textAlign: "center", width: "100%" }}>
            <CheckCircle sx={{ fontSize: 64, color: "success.main", mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Training Hoàn Thành
            </Typography>
            <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
              Quá trình training khuôn mặt đã hoàn thành thành công với 5 ảnh từ
              nhiều góc độ!
            </Typography>

            {selectedEmployee && (
              <Paper
                sx={{
                  p: 3,
                  mb: 3,
                  textAlign: "left",
                  maxWidth: 400,
                  margin: "0 auto",
                }}
              >
                <Typography variant="h6" gutterBottom>
                  Kết quả training:
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <strong>Nhân viên:</strong> {selectedEmployee.full_name}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Mã nhân viên:</strong>{" "}
                    {selectedEmployee.employee_code}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Số ảnh đã upload:</strong> {capturedFiles.length}/5
                  </Typography>
                  <Typography variant="body2" color="success.main">
                    <strong>✓ Đã training model thành công</strong>
                  </Typography>
                </Box>
                {registrationStatus && (
                  <Typography variant="body2">
                    <strong>Tổng ảnh trong hệ thống:</strong>{" "}
                    {registrationStatus.imageCount || capturedFiles.length}
                  </Typography>
                )}
              </Paper>
            )}

            <Button
              variant="contained"
              onClick={handleResetTraining}
              startIcon={<Person />}
            >
              Training nhân viên khác
            </Button>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Card sx={{ width: "100%" }}>
      <CardContent sx={{ width: "100%" }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {renderStepContent(activeStep)}

        <FaceRecognitionCamera
          open={cameraOpen}
          onCapture={handleCaptureImage}
          onClose={closeCamera}
          mode="registration"
          loading={loading}
          employeeId={selectedEmployee?.id}
        />
      </CardContent>
    </Card>
  );
};

export default AdminTrainingTab;
