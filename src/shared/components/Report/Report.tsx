/* eslint-disable camelcase */
import React, { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTheme } from "@react-navigation/native";
import Text from "@shared-components/TextWrapper/TextWrapper";
import {
  AddNewComplainParams,
  ComplainService,
} from "@services/Apis/complainService/complainService";
import { useApiState } from "utils/hooks";
import _ from "lodash";
import Toast from "react-native-toast-message";
import { ThunkDispatch } from "redux-thunk";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "utils/store";
import { getAllUserInfo } from "utils/store/actions/userInfo";
import Button from "@shared-components/Button";
import { TextInput as DefaultTextInput } from "react-native-paper";
import IconButton from "@screens/IconButton";

import {
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import fonts from "@fonts";
import { localStrings } from "shared/localization";
import { Dropdown } from "react-native-element-dropdown";
import FormInput from "@shared-components/FormInput";
import Logger from "utils/Logger";

const Report = ({
  isVisible,
  onClose,
  modelId,
  reportedItem,
}: {
  isVisible: boolean;
  onClose: () => void;
  reportedItem: string;
  modelId?: string;
}): JSX.Element | null => {
  const [items, setItems] = useState<{ label: string; value: string }[]>([]);
  const theme = useTheme();
  const {
    userInfo: { userInfo },
  } = useSelector((state: RootState) => state);

  const [isDropdownDisabled, setIsDropdownDisabled] = useState<boolean>(true);
  const fetchComplainTypes = async () => {
    const result = await ComplainService.getComplainTypes();
    setItems(result);
  };
  const { control, handleSubmit } = useForm<{
    complainTypeId: string;
    details: string;
  }>();

  const onComplainSubmit = useCallback((params?: AddNewComplainParams) => {
    return ComplainService.addNewComplain(params);
  }, []);

  const {
    state: postComplainState,
    lazyApiCall: addNewComplain,
    resetApiCallState,
  } = useApiState({ apiCall: onComplainSubmit, isLazy: true });

  const dispatch: ThunkDispatch<RootState, void, any> = useDispatch();

  const fetchUserData = useCallback(
    () => dispatch(getAllUserInfo()),
    [dispatch],
  );

  useEffect(() => {
    fetchComplainTypes();
    if (_.isEmpty(userInfo)) {
      fetchUserData();
    }
  }, []);

  useEffect(() => {
    setIsDropdownDisabled(_.isEmpty(items));
  }, [items]);

  useEffect(() => {
    Logger.debug("Report", { postComplainState });
    if (!_.isEmpty(postComplainState.error)) {
      Toast.show({
        autoHide: true,
        type: "error",
        text1: localStrings.somethingWentWrong,
        text2Style: [styles.toastText, { color: theme.colors.heavyRed }],
        visibilityTime: 2000,
        text2: localStrings.toastErrorDesc2,
      });
    }
    if (!_.isEmpty(postComplainState.data) && !postComplainState.isLoading) {
      Toast.show({
        autoHide: true,
        type: "success",
        text1: localStrings.success,
        text2Style: [styles.toastText, { color: theme.colors.heavyGreen }],
        text2: localStrings.toastSucces,
        visibilityTime: 2000,
      });

      control._reset();

      onClose();
      resetApiCallState();
    }
  }, [postComplainState]);

  return isVisible ? (
      <View style={styles.container}>
        <Modal
          animationType="slide"
          transparent={true}
          visible={isVisible}
          onRequestClose={onClose}
        >
          <TouchableOpacity style={styles.backdrop} onPress={onClose}>
            <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
              <ScrollView keyboardShouldPersistTaps={"handled"}>
                <View style={styles.dropdownSection}>
                  <Text
                    style={styles.sectionTitle}
                    fontFamily={fonts.poppins.semiBold}
                    color="black"
                  >
                    {localStrings.reportModalTypeTitle}
                  </Text>
                  <Controller
                    control={control}
                    name="complainTypeId"
                    rules={{
                      required: {
                        value: true,
                        message: localStrings.complainTypeIsRequired!,
                      },
                    }}
                    render={({
                      field: { onChange, value },
                      fieldState: { error },
                    }) => (
                      <>
                        <Dropdown
                          value={value as unknown as string}
                          data={items}
                          valueField={"value" as never}
                          labelField={"label" as never}
                          iconStyle={[
                            styles.dropdownIcon,
                            isDropdownDisabled
                              ? { tintColor: theme.colors.lightGray }
                              : undefined,
                          ]}
                          itemTextStyle={[
                            styles.dropdownItemText,
                            { color: theme.colors.lightText },
                          ]}
                          selectedTextStyle={[
                            styles.dropdownSelectedText,
                            { color: theme.colors.lightText },
                          ]}
                          style={[
                            styles.dropdownField,
                            {
                              borderColor: error
                                ? theme.colors.heavyRed
                                : theme.colors.borderColor,
                            },
                          ]}
                          placeholder={localStrings.complainTypePlaceholder}
                          placeholderStyle={[
                            styles.dropdownPlaceholder,
                            { color: theme.colors.borderColor },
                          ]}
                          onChange={(item) => onChange(item.value)}
                          disable={isDropdownDisabled}
                        />
                        {error && ( // Display custom error message if there's a validation error
                          <Text style={[styles.errorText, { color: theme.colors.heavyRed }]}>
                            {error.message}
                          </Text>
                        )}
                      </>
                    )}
                  />
                </View>
                <View>
                  <Text fontFamily={fonts.poppins.semiBold} color="black">
                    {localStrings.reportModalDescriptionTitle}
                  </Text>
                  <FormInput
                    control={control}
                    name={"details"}
                    placeholder={localStrings.moreDetails}
                    numberOfLines={5}
                    multiline
                    rules={{
                      required: {
                        value: true,
                        message: "Empty details",
                      },
                    }}
                    containerStyle={styles.formInputContainer}
                    titleStyle={styles.formInputTitle}
                    CustomInput={
                      <DefaultTextInput
                        multiline={true}
                        numberOfLines={7} // Adjust this value as needed
                        style={styles.descriptionInput}
                        cursorColor={"grey"}
                        placeholderTextColor={"#C7C7C7"}
                        activeUnderlineColor={"transparent"}
                      />
                    }
                  />
                </View>
              </ScrollView>

              <Button
                customStyle={styles.submitButton}
                contentStyle={styles.submitButtonContent}
                disabled={false}
                onPress={handleSubmit((data) => {
                  Logger.debug("Report", { data });
                  Logger.debug("Report", { userInfo });
                  addNewComplain({
                    description: `${data.details}`,
                    email: userInfo?.email,
                    issue_type_id: data.complainTypeId,
                    status: "open",
                    modelId,
                  });
                })}
                icon={() => (
                  <IconButton
                    name={"send"}
                    customStyle={styles.submitButtonIcon}
                  />
                )}
              >
                <Text
                  color="white"
                  text={localStrings.sendreport}
                  style={styles.submitButtonText}
                  h4
                  fontFamily={fonts.poppins.medium}
                />
              </Button>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      </View>
    ) : null;
};
export const WINDOWHEIGHT = Dimensions.get("screen").height;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    // backgroundColor: "red",
    // backgroundColor: "white",
    // height: WINDOWHEIGHT * 0.7,
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalContent: {
    height: WINDOWHEIGHT * 0.6,
    elevation: 10,
    shadowColor: "black",
    shadowOpacity: 0.5,
    shadowOffset: { height: -20, width: 1 },
    shadowRadius: 5,
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    justifyContent: "space-between",
    padding: 20,
  },
  toastText: {
    fontSize: 14,
  },
  dropdownSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    marginBottom: 10,
  },
  dropdownIcon: {},
  dropdownItemText: {
    textAlign: "left",
  },
  dropdownSelectedText: {
    textAlign: "left",
  },
  dropdownField: {
    borderWidth: 1,
    height: 50,
    borderRadius: 4,
    paddingHorizontal: 10,
  },
  dropdownPlaceholder: {},
  errorText: {},
  formInputContainer: {
    paddingHorizontal: 0,
  },
  formInputTitle: {
    marginBottom: -10,
  },
  descriptionInput: {
    fontSize: 16,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderBottomColor: "#C7C7C7",
    borderColor: "#C7C7C7",
    width: "100%",
    fontFamily: fonts.poppins.regular,
  },
  submitButton: {
    backgroundColor: "#E60000",
    marginVertical: 10,
    width: "100%",
  },
  submitButtonContent: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonIcon: {
    marginVertical: 1,
    marginLeft: -10,
  },
  submitButtonText: {},
});

export default Report;
