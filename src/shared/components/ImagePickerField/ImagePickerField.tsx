import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Platform,
  // eslint-disable-next-line react-native/split-platform-components
  PermissionsAndroid,
} from "react-native";
import { launchCamera, type Asset } from "react-native-image-picker";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { localStrings } from "shared/localization";
import Logger from "utils/Logger";

// Props for the base ImagePicker component
interface ImagePickerProps {
  value?: Asset[];
  onChange: (images: Asset[]) => void;
  maxImages?: number;
  error?: string;
}

// The base ImagePicker component that will be wrapped by the Controller
const ImagePicker = ({
  value = [],
  onChange,
  maxImages = 10,
  error,
}: ImagePickerProps) => {
  const selectedImages = value;

  const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: "Camera Permission",
            message: "App needs camera permission to take pictures",
            buttonNeutral: "Ask Me Later",
            buttonNegative: "Cancel",
            buttonPositive: "OK",
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        Logger.warn("ImagePickerField", err);
        return false;
      }
    }
    return true; // iOS handles permissions differently
  };

  const handleOpenCamera = async () => {
    const hasPermission = await requestCameraPermission();

    if (!hasPermission) {
      Logger.debug("ImagePickerField", "Camera permission denied");
      return;
    }

    // OPTIMIZED OPTIONS FOR SMALLER FILE SIZE
    const options = {
      mediaType: "photo" as const,
      includeBase64: false,
      saveToPhotos: true,
      // IMAGE OPTIMIZATION SETTINGS
      quality: 0.7, // Reduce quality (0.1 to 1.0) - 70% quality
      maxWidth: 1920, // Limit maximum width
      maxHeight: 1080, // Limit maximum height
      // Alternative smaller sizes for even more compression:
      // maxWidth: 1280, maxHeight: 720 for smaller files
      // maxWidth: 800, maxHeight: 600 for very small files
    };

    launchCamera(options as any, (response) => {
      if (response.didCancel) {
        Logger.debug("ImagePickerField", "User cancelled camera");
      } else if (response.errorCode) {
        Logger.debug("ImagePickerField", "Camera Error: ", response.errorMessage);
      } else if (response.assets && response.assets.length > 0) {
        const asset = response?.assets[0];

        // Log the optimized file size for debugging
        Logger.debug("ImagePickerField", "Optimized image size:", asset.fileSize, "bytes");
        Logger.debug("ImagePickerField", 
          "Optimized image dimensions:",
          asset.width,
          "x",
          asset.height,
        );

        const newImages = [...selectedImages, asset];
        onChange(newImages.slice(0, maxImages));
      }
    });
  };

  const removeImage = (index: number) => {
    const newImages = [...selectedImages];
    newImages.splice(index, 1);
    onChange(newImages);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.card, error ? styles.buttonError : null]}>
        <TouchableOpacity style={[styles.addButton]} onPress={handleOpenCamera}>
          <Icon
            name={"calendar-edit"}
            type={IconType.MaterialCommunityIcons}
            size={responsiveStyles.scaleSize(15)}
            color={"black"}
            style={styles.inlineStyle1}
          />
          <Text style={styles.cardText}>{localStrings.uploadImages}</Text>
        </TouchableOpacity>
        {selectedImages.length > 0 && (
          <View style={styles.previewContainer}>
            <Text style={styles.previewTitle}>
              Selected Images ({selectedImages.length}/{maxImages})
            </Text>
            <ScrollView horizontal style={styles.previewScroll}>
              {selectedImages.map((image, index) => (
                <View key={index} style={styles.imageContainer}>
                  <Image
                    source={{ uri: image.uri }}
                    style={styles.previewImage}
                  />
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeImage(index)}
                  >
                    <Text style={styles.removeButtonText}>×</Text>
                  </TouchableOpacity>
                  {/* Optional: Show file size for debugging */}
                  {__DEV__ && (
                    <Text style={styles.debugText}>
                      {Math.round((image.fileSize || 0) / 1024)}KB
                    </Text>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

// Props for the controlled field component
interface ImagePickerFieldProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  maxImages?: number;
  rules?: any;
  label?: string;
}

// The controlled field component that connects to React Hook Form
export function ImagePickerField<T extends FieldValues>({
  name,
  control,
  maxImages = 10,
  rules,
  label,
}: ImagePickerFieldProps<T>) {
  return (
    <View>
      {label && <Text style={styles.label}>{label}</Text>}
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <ImagePicker
            value={value}
            onChange={onChange}
            maxImages={maxImages}
            error={error?.message}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 8,
    color: "#333",
  },
  buttonError: {
    borderColor: "#e74c3c",
    borderWidth: 1,
  },
  previewContainer: {
    marginTop: 20,
  },
  card: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderStyle: "dashed",
    justifyContent: "center",
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
    minHeight: 100,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  previewScroll: {
    flexDirection: "row",
  },
  imageContainer: {
    marginRight: 10,
    position: "relative",
  },
  previewImage: {
    width: 100,
    marginTop: 10,
    height: 100,
    borderRadius: 8,
  },
  removeButton: {
    position: "absolute",
    right: -10,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  removeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorText: {
    color: "#e74c3c",
    fontSize: 14,
    marginTop: 5,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  cardText: {
    color: "#0e86d4",
    fontSize: 16,
    marginRight: 10,
    textAlign: "center",
  },
  // Debug style for showing file sizes
  debugText: {
    fontSize: 10,
    color: "#666",
    textAlign: "center",
    marginTop: 2,
  },

  inlineStyle1: { marginRight: 10 },
});

export default ImagePickerField;
