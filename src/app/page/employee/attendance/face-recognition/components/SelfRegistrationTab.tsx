// src/pages/employee/face-registration/components/SelfRegistrationTab.tsx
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
} from "@mui/material";
import { CameraAlt, CheckCircle } from "@mui/icons-material";
import {
  handleCheckFaceRegistrationStatus,
  handleRegisterMultipleFaces,
} from "../../../../../../api/faceRegistrationApi";
import FaceRecognitionCamera from "../FaceRecognitionCamera";

interface SelfRegistrationTabProps {
  employee: any;
  message: any;
  setMessage: (message: any) => void;
}

const SelfRegistrationTab: React.FC<SelfRegistrationTabProps> = ({
  employee,
  message,
  setMessage,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [capturedFiles, setCapturedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState<any>(null);

  const steps = [
    "Chụp ảnh góc chính diện",
    "Chụp ảnh góc nghiêng trái 15°",
    "Chụp ảnh góc nghiêng phải 15°",
    "Chụp ảnh góc nghiêng trái 30°",
    "Chụp ảnh góc nghiêng phải 30°",
    "Hoàn thành đăng ký",
  ];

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
    if (employee?.id) {
      checkRegistrationStatus();
    }
  }, [employee]);

  const checkRegistrationStatus = async () => {
    if (!employee?.id) return;
    try {
      const status = await handleCheckFaceRegistrationStatus(employee.id);
      setRegistrationStatus(status);
    } catch (error) {
      console.error("Error checking registration status:", error);
    }
  };

  const openCamera = () => setCameraOpen(true);
  const closeCamera = () => setCameraOpen(false);

  const handleCaptureImage = async (imageData: string, imageFile?: File) => {
    const newImages = [...capturedImages, imageData];
    setCapturedImages(newImages);

    if (imageFile) {
      // Resize trước khi thêm vào capturedFiles
      const resizedFile = await resizeImageFile(imageFile, 800);
      const newFiles = [...capturedFiles, resizedFile];
      setCapturedFiles(newFiles);
    }

    closeCamera();

    if (newImages.length < 5) {
      setActiveStep((prev) => prev + 1);
    } else {
      setActiveStep(5);
    }
  };

  // Sử dụng batch upload để upload tất cả ảnh cùng lúc
  const handleRegisterFaces = async () => {
    if (!employee?.id || capturedFiles.length < 5) {
      setMessage({ type: "error", text: "Vui lòng chụp đủ 5 ảnh để đăng ký" });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      // Sử dụng batch upload API
      const result = await handleRegisterMultipleFaces(
        employee.id,
        capturedFiles
      );

      if (result.success) {
        setMessage({
          type: "success",
          text:
            result.message ||
            `Đăng ký thành công ${result.successful_uploads}/${result.total_images} ảnh!`,
        });
        setActiveStep(6);
        checkRegistrationStatus();
      } else {
        // Hiển thị chi tiết lỗi nếu có
        if (result.results) {
          const failedUploads = result.results.filter((r) => !r.success);
          const errorDetails = failedUploads
            .map((r) => `${r.filename}: ${r.error || "Upload failed"}`)
            .join(", ");

          setMessage({
            type: "error",
            text: `Đăng ký hoàn thành với ${result.successful_uploads}/${result.total_images} ảnh thành công. Lỗi: ${errorDetails}`,
          });
        } else {
          setMessage({
            type: "error",
            text: result.error || "Đăng ký khuôn mặt thất bại!",
          });
        }
      }
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Đăng ký khuôn mặt thất bại!",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetRegistration = () => {
    setCapturedImages([]);
    setCapturedFiles([]);
    setActiveStep(0);
    setMessage(null);
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return "Nhìn thẳng vào camera, đảm bảo khuôn mặt nằm trong khung và ánh sáng đầy đủ";
      case 1:
        return "Nghiêng đầu sang trái khoảng 15 độ, giữ nguyên vai";
      case 2:
        return "Nghiêng đầu sang phải khoảng 15 độ, giữ nguyên vai";
      case 3:
        return "Nghiêng đầu sang trái khoảng 30 độ, tạo góc rõ rệt hơn";
      case 4:
        return "Nghiêng đầu sang phải khoảng 30 độ, tạo góc rõ rệt hơn";
      case 5:
        return "Xác nhận đăng ký với 5 ảnh đã chụp";
      default:
        return "";
    }
  };

  const getStepInstruction = (step: number) => {
    switch (step) {
      case 0:
        return "Chụp ảnh mặt chính diện";
      case 1:
        return "Chụp ảnh nghiêng trái 15°";
      case 2:
        return "Chụp ảnh nghiêng phải 15°";
      case 3:
        return "Chụp ảnh nghiêng trái 30°";
      case 4:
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

  return (
    <Card>
      <CardContent>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {activeStep < 5 && (
          <Box
            sx={{
              textAlign: "center",
              py: 4,
              display: "grid",
              gridAutoFlow: "row",
              gap: 3,
            }}
          >
            <Typography variant="h6" gutterBottom>
              Bước {activeStep + 1}: {steps[activeStep]}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {getStepContent(activeStep)}
            </Typography>

            <Button
              variant="contained"
              size="large"
              startIcon={<CameraAlt />}
              onClick={openCamera}
              disabled={loading || cameraOpen}
            >
              {getStepInstruction(activeStep)}
            </Button>

            {capturedImages.length > 0 && (
              <Box
                sx={{
                  display: "grid",
                  gridAutoFlow: "row",
                  gap: 2,
                }}
              >
                <Typography variant="body2" color="textSecondary">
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
          </Box>
        )}

        {activeStep === 5 && (
          <Box
            sx={{
              textAlign: "center",
              display: "grid",
              gridAutoFlow: "row",
              gap: 3,
            }}
          >
            <Typography variant="h6" gutterBottom>
              Xác nhận đăng ký
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Kiểm tra 5 ảnh đã chụp và hoàn tất đăng ký
            </Typography>

            <Grid
              container
              spacing={2}
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: 2,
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
              }}
            >
              <Button
                variant="contained"
                onClick={handleRegisterFaces}
                disabled={loading}
                startIcon={
                  loading ? <CircularProgress size={20} /> : <CheckCircle />
                }
              >
                {loading ? "Đang upload ảnh..." : "Hoàn tất đăng ký"}
              </Button>
              <Button
                variant="outlined"
                onClick={handleResetRegistration}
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
        )}

        {activeStep === 6 && (
          <Box
            sx={{
              textAlign: "center",
              py: 4,
              display: "grid",
              gridAutoFlow: "row",
              gap: 2,
            }}
          >
            <CheckCircle
              sx={{
                fontSize: 64,
                color: "success.main",
                justifySelf: "center",
              }}
            />
            <Typography variant="h5" gutterBottom>
              Đăng ký thành công!
            </Typography>
            <Typography variant="body1" color="textSecondary">
              Khuôn mặt của bạn đã được đăng ký thành công với{" "}
              {capturedFiles.length} ảnh từ nhiều góc độ khác nhau.
            </Typography>
            {registrationStatus && (
              <Typography variant="body2">
                Tổng số ảnh đã đăng ký:{" "}
                {registrationStatus.imageCount || capturedFiles.length}
              </Typography>
            )}
            <Button
              variant="outlined"
              onClick={handleResetRegistration}
              sx={{ justifySelf: "center" }}
            >
              Đăng ký lại
            </Button>
          </Box>
        )}
      </CardContent>

      <FaceRecognitionCamera
        open={cameraOpen}
        onCapture={handleCaptureImage}
        onClose={closeCamera}
        mode="registration"
        loading={loading}
        employeeId={employee?.id}
      />
    </Card>
  );
};

export default SelfRegistrationTab;
