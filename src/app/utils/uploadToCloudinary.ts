// src/utils/uploadToCloudinary.ts
const CLOUDINARY_UPLOAD_PRESET = "farm_chain";
const CLOUDINARY_CLOUD_NAME = "dzdknv8bw";

export const uploadToCloudinary = async (file: File): Promise<string> => {
  try {
    console.log("📤 Bắt đầu upload ảnh:", file.name, file.size, file.type);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", "farm_products"); // Thêm folder để quản lý

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    console.log("📨 Response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Cloudinary error response:", errorText);
      throw new Error(
        `Upload failed: ${response.status} - ${response.statusText}`
      );
    }

    const data = await response.json();
    console.log(" Cloudinary response:", data);

    if (data.secure_url) {
      console.log("🖼️ Upload thành công:", data.secure_url);
      return data.secure_url;
    } else {
      console.error("❌ No secure_url in response:", data);
      throw new Error("Upload failed: No secure URL returned");
    }
  } catch (error) {
    console.error("💥 Upload error:", error);
    throw error;
  }
};
