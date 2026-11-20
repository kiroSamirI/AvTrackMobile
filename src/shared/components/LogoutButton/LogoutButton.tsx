import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { useAuth } from "shared/Hooks/useAuth";
import Icon, { IconType } from "react-native-dynamic-vector-icons";

interface LogoutButtonProps {}

const LogoutButton: React.FC<LogoutButtonProps> = () => {
  const auth = useAuth();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => {
          auth.operations?.signOut();
        }}
      >
        <Icon
          name={"logout"}
          type={IconType.AntDesign}
          size={responsiveStyles.scaleSize(24)}
          color={"#002788"}
        />
      </TouchableOpacity>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    marginTop: 3,
  },
});
export default LogoutButton;
