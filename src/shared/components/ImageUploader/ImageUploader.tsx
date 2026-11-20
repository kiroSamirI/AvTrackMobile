import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import DocumentPicker, {
  type DocumentPickerResponse,
} from "react-native-document-picker";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { localStrings } from "shared/localization";
import { responsiveStyles } from "utils/responsiveness/responsive";
import Logger from "utils/Logger";

const ImageUploader = () => {
  const [images, setImages] = useState<DocumentPickerResponse[]>([]);
  const [secondSectionImages, setSecondSectionImages] =
    useState<DocumentPickerResponse[]>([]);

  const pickImagesForSection = async () => {
    try {
      const results = await DocumentPicker.pick({
        type: [DocumentPicker?.types?.images],
        allowMultiSelection: true,
      });

      Logger.debug("ImageUploader", "Selected images for :", results);

      setImages(results);
    } catch (err) {
      if (DocumentPicker?.isCancel(err)) {
        Logger.debug("ImageUploader", "User cancelled image picker");
      } else {
        Logger.error("ImageUploader", "Error selecting images:", err);
        throw err;
      }
    }
  };

  const removeImage = (index: any) => {
    const updatedImages = [...images];
    updatedImages.splice(index, 1);
    setImages(updatedImages);
  };

  const uploadImages = async (images: any[]) => {
    if (images.length === 0) {
      Logger.debug("ImageUploader", "No images to upload");
      return;
    }

    try {
      const formData = new FormData();

      images.forEach((image: any, index: any) => {
        formData.append("images", {
          uri: image.uri,
          type: image.type,
          name: image.name || `image-${index}.${image.type.split("/")[1]}`,
        });
      });

      const response = await fetch("YOUR_UPLOAD_URL", {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const responseData = await response.json();
      Logger.debug("ImageUploader", "Upload response:", responseData);

      Alert.alert("Images uploaded successfully!");
    } catch (error) {
      Logger.error("ImageUploader", "Error uploading images:", error);
      Alert.alert("Failed to upload images");
    }
  };

  const renderCardContent = (images: any[], _section?: any) => {
    if (images.length === 0) {
      return (
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => pickImagesForSection()}
        >
          <Icon
            name={"calendar-edit"}
            type={IconType.MaterialCommunityIcons}
            size={responsiveStyles.scaleSize(15)}
            color={"black"}
            style={styles.inlineStyle1}
          />
          <Text style={styles.cardText}>{localStrings.uploadImages}</Text>
        </TouchableOpacity>
      );
    } else {
      return (
        <View style={styles.imagesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {images.map((image: any, index: any) => (
              <View key={index} style={styles.imageWrapper}>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeImage(index)}
                >
                  {/* <X size={16} color="#fff" /> */}
                  <Icon
                    name={"close"}
                    type={IconType.MaterialCommunityIcons}
                    size={responsiveStyles.scaleSize(15)}
                    color={"white"}
                  />
                </TouchableOpacity>
                <Image
                  source={{ uri: image.uri }}
                  style={styles.preview}
                  resizeMode="cover"
                />
                <Text style={styles.imageName} numberOfLines={1}>
                  {image.name || `Image ${index + 1}`}
                </Text>
              </View>
            ))}
          </ScrollView>
          <TouchableOpacity
            style={styles.addMoreButton}
            onPress={() => pickImagesForSection()}
          >
            <Icon
              name={"calendar-edit"}
              type={IconType.MaterialCommunityIcons}
              size={responsiveStyles.scaleSize(15)}
              color={"black"}
              style={styles.inlineStyle2}
            />
            <Text style={styles.addMoreText}>{localStrings.addMore} </Text>
          </TouchableOpacity>
        </View>
      );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>{renderCardContent(images, "first")}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "right",
    marginBottom: 10,
    color: "#333",
  },
  card: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderStyle: "dashed",
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
    minHeight: 100,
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
  questionText: {
    fontSize: 16,
    textAlign: "right",
    marginBottom: 10,
    color: "#333",
  },
  imagesContainer: {
    width: "100%",
  },
  imageWrapper: {
    marginRight: 10,
    position: "relative",
  },
  preview: {
    width: 80,
    height: 80,
    borderRadius: 5,
  },
  imageName: {
    width: 80,
    marginTop: 5,
    fontSize: 10,
    textAlign: "center",
  },
  removeButton: {
    position: "absolute",
    // top: -5,
    // right: -5,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  addMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
    padding: 8,
  },
  addMoreText: {
    color: "#0e86d4",
    fontSize: 14,
    marginRight: 5,
  },

  inlineStyle1: { marginRight: 10 },
  inlineStyle2: { marginRight: 10 },
});

export default ImageUploader;
