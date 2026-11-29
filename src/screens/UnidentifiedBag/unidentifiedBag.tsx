import { useNavigation, useTheme } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { SCREENS } from "@shared-constants";
import { RootState } from "utils/store";
import { AirlinesService } from "@services/Apis/airlines";
import { AirportsService } from "@services/Apis/Airports";
import Button from "@shared-components/Button";
import DropdownForm from "@shared-components/Dropdown/Dropdown";
import React, {
  FunctionComponent,
  useCallback,
  useState,
  useEffect,
} from "react";
import { Modal, StyleSheet, View } from "react-native";
import { Calendar } from "react-native-calendars";
import { Airline } from "shared/@types/Airline";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { responsiveStyles } from "utils/responsiveness/responsive";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import Stepper from "@shared-components/Stepper/Stepper";
import { useForm } from "react-hook-form";
import FlightForUnidentified from "./components/FlightForUnidentified";
import ImagePickerField from "@shared-components/ImagePickerField/ImagePickerField";
import { UnidentifiedBagsService } from "@services/Apis/unidentifiedBags";
import { useApiState } from "utils/hooks";
import Toast from "react-native-toast-message";
import _ from "lodash";

interface UnidetifiedBagProps {}
type TransformedData = {
  label: string;
  value: string;
};

function transformData(data: Airline[]): TransformedData[] {
  return data.map((item) => ({
    label: item.name,
    value: item.pk,
  }));
}

const UnidetifiedBag: FunctionComponent<UnidetifiedBagProps> = () => {
  const navigation = useNavigation<any>();
  const { userInfo } = useSelector((state: RootState) => state.userInfo);
  const isStore = !!userInfo?.role?.some(
    (role) => role.name?.toLowerCase() === "store",
  );
  const setSelectedAirport = (_value: any) => {};
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [formattedDate, setFormattedDate] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [stepsValid, setStepsValid] = useState([false, false, false]);
  const theme = useTheme();

  const [airelinePage, setairelinePage] = useState<number>(1);
  const [isCalendarVisible, setCalendarVisible] = useState(false);

  const [aireportPage, setAirportPage] = useState<number>(1);
  const {
    control,
    getValues,
    handleSubmit,
    reset,
    setValue,
    formState,
    watch,
  } = useForm<{
    Airport: string;
    Airline: string;
    images: object[];
    flightId: string;
  }>();

  // Watch for changes in form values
  const watchAirport = watch("Airport");
  const watchAirline = watch("Airline");
  const watchFlightId = watch("flightId");
  const watchImages = watch("images");

  // Validate steps when relevant values change
  useEffect(() => {
    const validateSteps = () => {
      const newStepsValid = [...stepsValid];

      // Step 1: Validate Airport, Airline, and Date
      newStepsValid[0] = Boolean(watchAirport && watchAirline && selectedDate);

      // Step 2: Validate Flight selected
      newStepsValid[1] = Boolean(watchFlightId);

      // Step 3: Validate Images
      newStepsValid[2] = Boolean(watchImages && watchImages.length > 0);

      setStepsValid(newStepsValid);
    };

    validateSteps();
  }, [watchAirport, watchAirline, selectedDate, watchFlightId, watchImages]);

  const handleDayPress = (day: { dateString: string }) => {
    const date = new Date(day?.dateString);
    setSelectedDate(date);

    const formattedString = date.toDateString();
    setFormattedDate(formattedString);

    setCalendarVisible(false);
  };

  const getAirlines = useCallback(
    async (airelinePageNumber: number, query?: string) => {
      setairelinePage(airelinePageNumber);
      return await AirlinesService.getAllAirlines({
        name: query,
        page: airelinePageNumber,
      });
    },
    [airelinePage],
  );

  const createUnidetifiedBag = useCallback(async (data: FormData) => {
    return await UnidentifiedBagsService.createUniditinfiedBag(data);
  }, []);

  const {
    lazyApiCall: createUnidetifiedBagService,
    resetApiCallState,
    state: {
      data: unidetifiedBagResponse,
      isLoading: unidetifiedBagLoading,
      error: unidetifiedBagError,
    },
  } = useApiState({
    apiCall: createUnidetifiedBag as any,
    isLazy: true,
  });

  const getAirports = useCallback(
    async (airportPageNumber: number, query?: string) => {
      setAirportPage(airportPageNumber);
      return await AirportsService.getAllAirports({
        query,
        page: airportPageNumber,
      });
    },
    [aireportPage],
  );

  const formatCalendarDate = (date: Date | null) => {
    if (!date) return "";

    const d = new Date(date);
    const month = "" + (d.getMonth() + 1);
    const day = "" + d.getDate();
    const year = d.getFullYear();

    const paddedMonth = month.length < 2 ? "0" + month : month;
    const paddedDay = day.length < 2 ? "0" + day : day;

    return [year, paddedMonth, paddedDay].join("-");
  };

  const StepOne = () => (
    <>
      <View style={styles.inlineStyle1}>
        <DropdownForm
          rules={{
            required: {
              value: true,
              message: localStrings.complainTypeIsRequired!,
            },
          }}
          name={"Airport"}
          control={control as any}
          reset={reset}
          fetchItems={getAirports as any}
          onselected={(value: any) => {
            setSelectedAirport(value);
          }}
          getNext={getAirports as any}
          formatFun={transformData as any}
          onSubmitFun={(() => {}) as any}
          onSelected={setAirportPage}
          title={localStrings?.airportName || ""}
          typePlaceholder={localStrings?.SelectAirport || ""}
        />
        <DropdownForm
          rules={{
            required: {
              value: true,
              message: localStrings.complainTypeIsRequired!,
            },
          }}
          name={"Airline"}
          control={control as any}
          reset={reset}
          fetchItems={getAirlines as any}
          getNext={getAirlines as any}
          formatFun={transformData as any}
          onSubmitFun={(() => {}) as any}
          onSelected={(value) => {
            // setSelectedAireline(value);
          }}
          title={localStrings?.airline || ""}
          typePlaceholder={localStrings?.SelectAirline || ""}
        />
      </View>
      <View
        style={styles.row}
      >
        <Button
          onPress={() => setCalendarVisible(true)}
          style={styles.row3}
          textColor="black"
        >
          <Icon
            name={"calendar-edit"}
            type={IconType.MaterialCommunityIcons}
            size={responsiveStyles.scaleSize(15)}
            color={"black"}
            style={styles.inlineStyle4}
          />
          <TextWrapper>
            {" "}
            {formattedDate
              ? `${localStrings.selected}: ${formattedDate}`
              : localStrings.handleDate}
          </TextWrapper>
        </Button>

        <Modal
          visible={isCalendarVisible}
          transparent={true}
          animationType="slide"
        >
          <View style={styles.modalContainer}>
            <View style={styles.calendarContainer}>
              <Calendar
                current={
                  selectedDate ? formatCalendarDate(selectedDate) : undefined
                }
                onDayPress={handleDayPress}
                markedDates={
                  selectedDate
                    ? {
                        [formatCalendarDate(selectedDate)]: {
                          selected: true,
                          marked: true,
                          selectedColor: "#0D47A1",
                        },
                      }
                    : {}
                }
              />
              <Button onPress={() => setCalendarVisible(false)}>Done</Button>
            </View>
          </View>
        </Modal>
      </View>
    </>
  );

  const StepThree = () => (
    <ImagePickerField
      control={control}
      name={"images"}
      maxImages={5}
      rules={{
        required: {
          value: true,
          message: localStrings.complainTypeIsRequired!,
        },
      }}
    />
  );

  const StepTwo = () => (
    <FlightForUnidentified
      onFlightPress={(item) => {
        setValue("flightId", item?.pk);
      }}
      airlineId={getValues("Airline")}
      airportId={getValues("Airport")}
      date={selectedDate}
    />
  );

  const handleStepChange = (step: number) => {
    setCurrentStep(step);
  };

  useEffect(() => {
    if (
      !_.isUndefined(unidetifiedBagError) &&
      _.isUndefined(unidetifiedBagResponse) &&
      !unidetifiedBagLoading
    ) {
      Toast.show({
        autoHide: true,
        type: "error",
        text1: unidetifiedBagError?.message ?? localStrings.somethingWentWrong,
        text2Style: {
          fontSize: 14,
          color: theme.colors.heavyRed,
        },
        visibilityTime: 2000,
        text2: localStrings.toastErrorDesc2,
      });
    }

    if (
      _.isUndefined(unidetifiedBagError) &&
      !_.isUndefined(unidetifiedBagResponse) &&
      !unidetifiedBagLoading
    ) {
      Toast.show({
        autoHide: true,
        type: "success",
        text1: localStrings.success,
        text2Style: {
          fontSize: 14,
          color: theme.colors.heavyGreen,
        },
        text2: localStrings.toastSucces,
        visibilityTime: 2000,
      });
      if (isStore) {
        const home = [...(navigation.getState()?.routes ?? [])]
          .reverse()
          .find((route: { name: string }) =>
            [
              SCREENS.RUSHHOME,
              SCREENS.STORAGEHOME,
              SCREENS.BELTHOME,
            ].includes(route.name),
          );
        if (home) {
          navigation.navigate(home.name, { screen: SCREENS.STORAGE });
          return;
        }
      }
      navigation.goBack();
    }
  }, [
    unidetifiedBagError,
    unidetifiedBagResponse,
    unidetifiedBagLoading,
    isStore,
    navigation,
  ]);
  return (
    <Screen
      title={localStrings.UnidentifiedBag}
      whiteBackground
      withBack={true}
      onBack={() => {
        navigation.goBack();
      }}
    >
      <Stepper
        onStepChange={handleStepChange}
        stepsValid={stepsValid}
        onPrev={(step) => {
          if (step === 0) {
            setValue("flightId", "");
          }
        }}
        isLoading={unidetifiedBagLoading}
        onComplete={() => {
          handleSubmit(async (args) => {
            const formData = new FormData();
            formData.append("flight_id", args.flightId);
            formData.append("airline_id", args.Airline);
            formData.append("airport_id", args.Airport);
            args?.images?.forEach((image, index) => {
              formData.append("unidentified_bag_images[]", {
                uri: (image as any)?.uri,
                type: (image as any)?.type,
                name: (image as any)?.fileName,
              });
            });
            await createUnidetifiedBagService(formData);
          })();
        }}
        stepViews={[StepOne(), StepTwo(), StepThree()]}
      />
    </Screen>
  );
};

export default UnidetifiedBag;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  calendarContainer: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
  },
  row: {marginHorizontal: 10, flexDirection: "row", width: "100%"},

  row3: {backgroundColor: "white",
            borderWidth: 1,
            borderColor: "lightgray",
            borderRadius: 5,
            padding: 5,
            width: "95%",
            flexDirection: "row",},

  inlineStyle1: { justifyContent: "center", alignItems: "center" },
  inlineStyle4: { marginRight: 10 },
});