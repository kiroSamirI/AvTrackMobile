/* eslint-disable camelcase */
import fonts from "@fonts";
import {
  RouteProp,
  useNavigation,
  useRoute,
  useTheme,
} from "@react-navigation/native";
import { UnloadedService } from "@services/Apis/unloaded/unloadedService";
import Button from "@shared-components/Button";
import FormInput from "@shared-components/ControlledFormInputV2/FormInput";
import ImagePickerField from "@shared-components/ImagePickerField/ImagePickerField";
import Text from "@shared-components/TextWrapper/TextWrapper";
import { SCREENS } from "@shared-constants";
import { lotties } from "@theme/themes";
import _ from "lodash";
import LottieView from "lottie-react-native";
import { RootStackParamList } from "navigation";
import React, { FC, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import { KeyboardAvoidingScrollView } from "react-native-keyboard-avoiding-scroll-view";
import Toast from "react-native-toast-message";
import { useSelector } from "react-redux";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { useApiState } from "utils/hooks";
import { RootState } from "utils/store";
import { Dropdown } from "react-native-element-dropdown";
import Logger from "utils/Logger";

interface UnloadedAndLeftBehindFormProps {}

const UnloadedAndLeftBehindForm: FC<UnloadedAndLeftBehindFormProps> = () => {
  const theme = useTheme();
  const route =
    useRoute<RouteProp<RootStackParamList, "UnloadedBags/LeftBehind/Form">>();
  const { userInfo } = useSelector((state: RootState) => state.userInfo);

  const isUnloaded =
    !!userInfo?.role?.find((r) => r.name.toLowerCase() === "unloded_rx") ||
    false;
  Logger.debug("UnloadedAndLeftBehindForm", isUnloaded);
  const { flightId, type } = route.params;
  const navigation = useNavigation<any>();
  const { lazyApiCall: lazyAddNewUnloadedAndLeftBehindBag, state } =
    useApiState({
      isLazy: true,
      apiCall: async (args: any) => {
        Logger.debug("UnloadedAndLeftBehindForm", "API Call with args:", args);
        // Simulate API call
        return await UnloadedService.addNewUnloadedAndLeftBehindBag(args);
      },
    });
  const { control, handleSubmit, setValue, reset } = useForm({
    defaultValues: {
      passenger_name: "",
      passenger_phone: "",
      passenger_email: "",
      airpoter_name: "",
      airpoter_phone: "",
      item_count: "",
      item_description: "",
      passenger_passport: "",
      bag_type: "small",
      flight_id: "",
      images: [],
    },
  });

  useEffect(() => {
    reset({
      passenger_name: "",
      passenger_passport: "",
      bag_type: "small",
      passenger_phone: "",
      passenger_email: "",
      airpoter_name: "",
      airpoter_phone: "",
      item_count: "",
      item_description: "",
      flight_id: flightId ?? "",
      images: [],
    });
  }, [reset, flightId]);

  const onSubmit = async (data: any) => {
    Logger.debug("UnloadedAndLeftBehindForm", "Form Data:", data);
    const formData = new FormData();
    formData.append("passenger_name", data.passenger_name);
    formData.append("passenger_phone", data.passenger_phone);
    formData.append("passenger_email", data.passenger_email);
    formData.append("airpoter_name", data.airpoter_name);
    formData.append("airpoter_phone", data.airpoter_phone);
    formData.append("item_count", data.item_count);
    formData.append("item_description", data.item_description);
    formData.append("passenger_passport", data.passenger_passport);
    formData.append("bag_type", data.passenger_passport);
    formData.append("flight_id", data.flight_id);
    data.images.forEach((image: any) => {
      formData.append("images[]", {
        uri: image?.uri,
        type: image?.type,
        name: image?.fileName,
      });
    });
    Logger.debug(
      "UnloadedAndLeftBehindForm",
      "Form Data with Images:",
      formData,
    );
    await lazyAddNewUnloadedAndLeftBehindBag(formData);
  };

  useEffect(() => {
    if (!state.isLoading && !!state.data && _.isEmpty(state.error)) {
      Toast.show({
        autoHide: true,
        type: "success",
        text1: localStrings.addedSuccessfully,
        text2Style: {
          fontSize: 14,
          color: "#478778",
        },
        text2: `New ${
          localStrings.titles?.[
            type === "leftBehind" ? "leftBehind" : "unloaded"
          ]
        } ${localStrings.addedSuccessfully}`,
      });

      // navigation.reset({
      //   index: 0,
      //   routes: [
      //     {
      //       name: SCREENS.UNLOADEDRXANDLEFTBEHINDHOME as never,
      //       params: {
      //         type: type,
      //       },
      //     },
      //   ],
      // });
      navigation.navigate(SCREENS.BAGDETAILS as never, {
        bag: state.data.data.bag,
      });
    } else if (!_.isEmpty(state.error)) {
      Toast.show({
        autoHide: true,
        type: "error",
        text1: localStrings.someThingWentWrong,
        text2Style: {
          fontSize: 14,
          color: "#B92026",
        },
        text2: localStrings.someThingWentWrongDuringProcessing,
      });
    }
  }, [state]);

  if (state.isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <LottieView
          source={lotties.loading}
          loop={true}
          style={styles.loadingAnimation}
          autoPlay={true}
          progress={1}
        />
      </View>
    );
  }

  return (
    <Screen
      whiteBackground
      withBack
      onBack={navigation.goBack}
      title={`New ${
        localStrings.titles?.[type === "leftBehind" ? "leftBehind" : "unloaded"]
      }`}
    >
      {isUnloaded && (
        <View style={styles.scanButtonWrapper}>
          <Button
            textColor="white"
            style={styles.scanButton}
            onPress={() => {
              navigation.navigate(SCREENS.SCANNING, {
                flightId,
                type: "unloaded",
                withBack: true,
              });
            }}
          >
            {localStrings.buttons?.scanUnloadedBag}
          </Button>
        </View>
      )}
      <KeyboardAvoidingScrollView
        contentContainerStyle={styles.scrollContent}
      >
        {/* Passenger Name */}
        <View style={styles.fieldGroup}>
          <Text fontFamily={fonts.poppins.semiBold} color="#040404">
            {localStrings.passengerName?.label}
          </Text>
          <FormInput
            name="passenger_name"
            control={control}
            rules={{ required: localStrings.passengerName?.required }}
            placeholder={localStrings.passengerName?.placeholder}
          />
        </View>

        {/* Passenger passport */}
        <View style={styles.fieldGroup}>
          <Text fontFamily={fonts.poppins.semiBold} color="#040404">
            {localStrings.passengerPassport?.label}
          </Text>
          <FormInput
            name="passenger_passport"
            control={control}
            rules={{ required: localStrings.passengerPassport?.required }}
            placeholder={localStrings.passengerPassport?.placeholder}
          />
        </View>

        {/* Passenger Phone */}
        <View style={styles.fieldGroup}>
          <Text fontFamily={fonts.poppins.semiBold} color="#040404">
            {localStrings.passengerPhone?.label}
          </Text>
          <FormInput
            name="passenger_phone"
            control={control}
            rules={{ required: localStrings.passengerPhone?.required }}
            placeholder={localStrings.passengerPhone?.placeholder}
            keyboardType="phone-pad"
          />
        </View>

        {/* Passenger Email */}
        <View style={styles.fieldGroup}>
          <Text fontFamily={fonts.poppins.semiBold} color="#040404">
            {localStrings.passengerEmail?.label}
          </Text>
          <FormInput
            name="passenger_email"
            control={control}
            rules={{
              // required: localStrings.passengerEmail?.required,
              pattern: {
                value: /^\S+@\S+\.\S+$/,
                message: localStrings.validation?.emailInvalid as string,
              },
            }}
            placeholder={localStrings.passengerEmail?.placeholder}
            keyboardType="email-address"
          />
        </View>

        {/* Airport Personnel Name */}
        <View style={styles.fieldGroup}>
          <Text fontFamily={fonts.poppins.semiBold} color="#040404">
            {localStrings.airportPersonal?.name.label}
          </Text>
          <FormInput
            name="airpoter_name"
            control={control}
            rules={{
              required: localStrings.airportPersonal?.name.required ?? "",
            }}
            placeholder={localStrings.airportPersonal?.name.placeholder}
          />
        </View>

        {/* Airport Personnel Phone */}
        <View style={styles.fieldGroup}>
          <Text fontFamily={fonts.poppins.semiBold} color="#040404">
            {localStrings.airportPersonal?.phone.label}
          </Text>
          <FormInput
            name="airpoter_phone"
            control={control}
            rules={{ required: localStrings.airportPersonal?.phone.required }}
            placeholder={localStrings.airportPersonal?.phone.placeholder}
            keyboardType="phone-pad"
          />
        </View>

        {/* Bag Type */}
        <View style={styles.fieldGroup}>
          <Text fontFamily={fonts.poppins.semiBold} color="#040404">
            {localStrings.bagType?.name.label}
          </Text>
          <Controller
            control={control}
            name="bag_type"
            rules={{
              required: {
                value: true,
                message: localStrings.bagType?.name.required || "",
              },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <>
                <Dropdown
                  value={value as unknown as string}
                  data={[
                    { label: localStrings.bagType?.small, value: "small" },
                    { label: localStrings.bagType?.medium, value: "medium" },
                    { label: localStrings.bagType?.large, value: "large" },
                  ]}
                  valueField={"value" as never}
                  labelField={"label" as never}
                  itemTextStyle={{
                    textAlign: "left",
                    color: theme.colors.lightText,
                  }}
                  selectedTextStyle={{
                    textAlign: "left",
                    color: theme.colors.lightText,
                  }}
                  style={{
                    borderWidth: 1,
                    borderColor: error
                      ? theme.colors.heavyRed
                      : theme.colors.borderColor,
                    height: 50,
                    borderRadius: 4,
                    paddingHorizontal: 10,
                  }} // main style
                  placeholder={localStrings.complainTypePlaceholder}
                  placeholderStyle={{ color: theme.colors.borderColor }}
                  onChange={(item) => onChange(item?.value)}
                />
                {error && ( // Display custom error message if there's a validation error
                  <Text style={{ color: theme.colors.heavyRed }}>
                    {error.message}
                  </Text>
                )}
              </>
            )}
          />
        </View>

        {/* Items Quantity */}
        <View style={styles.fieldGroup}>
          <Text fontFamily={fonts.poppins.semiBold} color="#040404">
            {localStrings.items?.count.label}
          </Text>
          <FormInput
            name="item_count"
            control={control}
            rules={{
              required: localStrings.items?.count.required,
              pattern: {
                value: /^\d+$/,
                message: localStrings.items?.count.numbersOnly as string,
              },
            }}
            placeholder={localStrings.items?.count.placeholder}
            keyboardType="numeric"
          />
        </View>

        {/* Items Description */}
        <View style={styles.fieldGroup}>
          <Text fontFamily={fonts.poppins.semiBold} color="#040404">
            {localStrings.items?.description.label}
          </Text>
          <FormInput
            name="item_description"
            rules={{
              required: localStrings.items?.count.required,
            }}
            control={control}
            placeholder={localStrings.items?.description.placeholder}
          />
        </View>

        {/* Image Picker */}
        <View style={styles.fieldGroup}>
          <ImagePickerField
            control={control}
            name="images"
            rules={{ required: localStrings.imagePicker?.required }}
            maxImages={5}
            label={localStrings.imagePicker?.label}
          />
        </View>

        {/* Submit Button */}
        <View style={styles.submitWrapper}>
          <Button
            textColor="white"
            style={styles.submitButton}
            onPress={handleSubmit(onSubmit)}
          >
            {localStrings.buttons?.submit}
          </Button>
        </View>
      </KeyboardAvoidingScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 150,
    flex: 1,
  },
  loadingAnimation: {
    width: 70,
    height: 70,
  },
  scanButtonWrapper: {
    marginBottom: 16,
    alignItems: "flex-end",
    marginRight: 10,
  },
  scanButton: {
    width: 250,
    borderRadius: 10,
    backgroundColor: "#002788",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 30,
    paddingBottom: 50,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  submitWrapper: {
    marginBottom: 16,
    alignItems: "flex-end",
    width: "100%",
  },
  submitButton: {
    width: 200,
    borderRadius: 10,
    backgroundColor: "#002788",
  },
});

export default UnloadedAndLeftBehindForm;
