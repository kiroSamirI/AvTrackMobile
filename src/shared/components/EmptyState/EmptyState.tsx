import React, { FC } from "react";
import { Image, View } from "react-native";
import { images } from "@theme/themes";
import Text from "@shared-components/TextWrapper/TextWrapper";

interface EmptyStateProps {
  title?: string;
  description?: string;
}

const EmptyState: FC<EmptyStateProps> = ({ title, description }) => {
  return (
    <View>
      <Image source={images.emptyState} />
      {title && <Text style={{}}>{title}</Text>}
      {description && <Text style={{}}>{description}</Text>}
    </View>
  );
};

export default EmptyState;
