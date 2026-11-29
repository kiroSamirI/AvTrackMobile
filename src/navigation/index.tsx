/* eslint-disable no-nested-ternary */
import React, { useEffect, useRef } from "react";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import {
  StackNavigationProp,
  createStackNavigator,
} from "@react-navigation/stack";
import {
  NavigationContainer,
  RouteProp,
  useRoute,
} from "@react-navigation/native";
import { isReadyRef, navigationRef } from "react-navigation-helpers";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
/**
 * ? Local & Shared Imports
 */
import { SCREENS } from "@shared-constants";
import { LightTheme, palette } from "@theme/themes";
// ? Screens
import LoginScreen from "@screens/Login/Login";
import HistoryScreen from "@screens/History/HistoryScreen";
import ScanScreen from "@screens/Scan/ScanScreen";
import { useAuth } from "shared/Hooks/useAuth";
import NeedHelpScreen from "features/NeedHelp/NeedHelpScreen";
import fonts from "@fonts";
import NeedHelpSuccess from "features/NeedHelp/needHelpSuccess";
import { useSelector } from "react-redux";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import LostRequestDetails from "@screens/LostRequestDetails/LostRequestDetails";
import BagDetails from "@screens/BagDetails";
import FlightsDetails from "@screens/FlightDetails/FlightDetails";
import FlightsBagsSearch from "@screens/FlightsBagsSearch/FlightsBagsSearch";
import { Bag } from "shared/@types/Flight";
import { FlightData } from "shared/@types/LostRequest";
import SuccessQrGate from "features/Scanning/Screens/SuccessQrGate";
import { RootState } from "utils/store";
import { Permission } from "shared/@types/User";
import { BagResult } from "shared/@types/FlightsBagsSearch";
import StorageScreen from "@screens/Storage/Storage";
import SectionDetails from "@screens/SectionDetails/SectionDetails";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { Dimensions, StyleSheet } from "react-native";
import HomeScreen from "@screens/Home/HomeScreen";
import Scanning from "features/Scanning";
import StorageSearch from "@screens/StorageSearch/StorageSearch";
import { useRedirection } from "utils/hooks/useRedirection";
import { Belt } from "shared/@types/Belt";
import UserHistoryScreen from "@screens/UserHistory/UserHistoryScreen";
import StoreBagDetails from "@screens/BagDetails/storeBagDetails";
import StoreDeliver from "@screens/StoreDeliver/StoreDeliver";
import StoreAirlines from "@screens/StoreIntake/StoreAirlines";
import StoreFlights from "@screens/StoreIntake/StoreFlights";
import AssignNotExistedBags from "@screens/AssignNotExistedBags/AssignNotExistedBags";
import AssignNotExistedBagsAirline from "@screens/AssignNotExistedBagsAirline/AssignNotExistedBagsAirline";
import { AssignDestination } from "shared/Hooks/useNotExistedBagsRedirection";
import { localStrings } from "shared/localization";
import MisroutedBags from "@screens/MisroutedBags/MisroutedBags";
import UnidentifiedBag from "@screens/UnidentifiedBag/unidentifiedBag";
import UnloadedAndLeftBehindBags from "@screens/UnloadedAndLeftBehindBags/UnloadedAndLeftBehindBags";
import UserUnLoadedOrLeftBehindHistory from "@screens/UserUnloadedOrLeftBehindHistory/userUnLoadedOrLeftBehindHistory";
import UnloadedAndLeftBehindForm from "@screens/UnloadedAndLeftBehindForm/UnloadedAndLeftBehindForm";
import UnidetifiedBagForm from "@screens/UnidentifiedBagForm/UnidetifiedBagForm";
import DriverHome from "@screens/DriverHome";
// import TripDetails from "@screens/TripDetails/TripDetails";
// import DeliveryRequestDetails from "@screens/DeliveryRequestDetails/DeliveryRequestDetails";
import { TripDeliveryRequest } from "shared/@types/Trip";
import _ from "lodash";
import TripDetails from "screens/TripDetails/TripDetails";
import DeliveryRequestDetails from "screens/DeliveryRequestDetails/DeliveryRequestDetails";
import DeliveryRequestBagDetails from "screens/DeliveryRequestBagDetails/DeliveryRequestBagDetails";
//TODO need to refactor because of issue of apper the login screen for a second
// ? If you want to use stack or tab or both

export type RootStackParamList = {
  [SCREENS.LOGIN]: undefined;
  [SCREENS.AUTHNAVIGATION]: undefined;
  [SCREENS.DETAIL]: undefined;
  [SCREENS.BELTHOME]: undefined;
  [SCREENS.RUSHHOME]: undefined;
  [SCREENS.DRIVERHOME]: undefined;
  [SCREENS.ADDLEFTBEHINDORUNLOEDEDFORM]: {
    flightId?: string;
    type: "unloaded" | "leftBehind";
  };
  [SCREENS.UNLOADEDRXANDLEFTBEHINDHOME]: {
    type: "unloaded" | "leftBehind";
  };
  [SCREENS.MISROUTEDBAGS]: undefined;
  [SCREENS.UNIDENTIFIEDBAG]: undefined;
  [SCREENS.STORAGEHOME]: undefined;
  [SCREENS.NeedHelpSuccess]: undefined;
  [SCREENS.NOTESISTEDBEFOREAIRLINE]: {
    destination?: AssignDestination;
    showToast?: (success: boolean, message?: string) => void;
    extraProps?: {
      showToast?: (success: boolean, message?: string) => void;
      bagTagNo: string;
      areaId?: string;
      flightId: string;
      lostRequestId?: string;
      isMisrouted?: boolean;
      airportId?: string;
    };
  };
  [SCREENS.NEEDHELP]: undefined;
  [SCREENS.SECTIONDETAILS]: { sectionId: string; sectionName: string };
  [SCREENS.STOREAIRLINES]: {
    areaId?: string;
    areaName?: string;
    status?: string;
    purpose?: "store" | "misrouted";
    airportId?: string;
    userId?: string;
    beltName?: string;
  };
  [SCREENS.STOREFLIGHTS]: {
    areaId?: string;
    areaName?: string;
    status?: string;
    airlineId: string;
    airlineName: string;
    purpose?: "store" | "misrouted";
    airportId?: string;
    userId?: string;
    beltName?: string;
  };
  [SCREENS.FLIGHTDETAILS]: { flightPk: string };
  [SCREENS.BAGDETAILS]: { bag: Bag; submitBtnStatus: string };
  [SCREENS.STOREBAGDETAILS]: {
    bag: BagResult;
    submitBtnStatus: string;
    storeBagId?: string;
  };
  [SCREENS.STOREDELIVER]: undefined;
  [SCREENS.SUCCESSQRGATE]: {
    success?: boolean;
    title?: string;
    description?: string;
    sectionStoreParams: {
      sectionID: string;
      status: string;
      sectionName: string;
    };
    lostRequestNumber?: string;
    type?: string;
    flightPK?: string;
    belt?: Belt;
  };
  [SCREENS.UNIDENTIFIEDBAGFORM]: undefined;
  [SCREENS.TRIPDETAILS]: { tripId: string };
  [SCREENS.DELIVERYREQUESTDETAILS]: {
    deliveryRequest: TripDeliveryRequest;
  };
  [SCREENS.DELIVERYREQUESTBAGDETAILS]: {
    bag: {
      pk: string;
      scan_time: string;
      bag_tag_no: string;
      status: string;
      bag_tag_url: string | null;
      created_at: string;
    };
  };
  [SCREENS.SCANNING]: {
    type: string;
    flightPK?: string;
    lostRequestNumber?: string;
    withBack?: boolean;
    pk?: string;
    user_id?: string;
    flight_date?: string;
    beltName?: string;
    status?: string;
    sectionInfo?: {
      sectionID: string;
      status: string;
      sectionName: string;
      flightId?: string;
      airlineId?: string;
    };
    isMisrouted?: boolean;
    airportId?: string;
    airlineId?: string;
    originalAirline?: string;
    originalFlight?: string;
    title?: string;
    passengerName?: string;
    organization?: string;
  };
  [SCREENS.LOSTREQUESTDETAILS]: {
    lostRequest?: FlightData;
    lostRequestNumber?: string;
  };
  [SCREENS.FLIGHTSBAGSSEARCH]: { autoFocus: boolean };
  [SCREENS.STORAGEHISTORY]: undefined;
  [SCREENS.STORAGESEARCH]: undefined;
  [SCREENS.NOTESISTEDBEFORE]: {
    destination: AssignDestination;
    airlineId: string;
    showToast?: (success: boolean, message?: string) => void;
    withPopTwo?: boolean;
    extraProps?: {
      showToast?: (success: boolean, message?: string) => void;
      bagTagNo: string;
      areaId?: string;
      flightId: string;
      lostRequestId?: string;
      isMisrouted?: boolean;
      airportId?: string;
    };
  };
};

export type RootBottomTabParamList = {
  [SCREENS.HISTORY]: undefined;
  [SCREENS.BELTHOME]: undefined;
  [SCREENS.RUSHHOME]: undefined;
  [SCREENS.STORAGEHOME]: undefined;
  [SCREENS.UNLOADEDRXANDLEFTBEHIND]: { type?: string };
  [SCREENS.UNLOADEDRXANDLEFTBEHINDHISTORY]: undefined;
  [SCREENS.STORAGE]: undefined;
  [SCREENS.DETAIL]: undefined;
  [SCREENS.SCAN]: undefined;
  [SCREENS.UNIDENTIFIEDBAGFORM]: undefined;
  [SCREENS.USERHISTORY]: undefined;
  [SCREENS.SCANNING]: undefined;
  [SCREENS.MISROUTEDBAGS]: undefined;
  [SCREENS.UNIDENTIFIEDBAG]: undefined;
  // [SCREENS.LOSTREQUESTDETAILS]: undefined;
  [SCREENS.BAGDETAILS]: { bag: Bag; submitBtnStatus: string };
  [SCREENS.FLIGHTDETAILS]: { flightPk: string };
};

// Define navigation and route props for each screen
export type FlightDetailsScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "FlightDetails"
>;

export type FlightDetailsScreenRouteProp = RouteProp<
  RootStackParamList,
  "FlightDetails"
>;

export type SuccessQrGateScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "SuccessQrGate"
>;

export type SuccessQrGateScreenRouteProp = RouteProp<
  RootStackParamList,
  "SuccessQrGate"
>;

export type ScanningScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "Scanning"
>;

export type ScanningScreenRouteProp = RouteProp<RootStackParamList, "Scanning">;

export type BagDetailsScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "BagDetails"
>;

export type BagNotExistedBeforeScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "NotExistedBefore"
>;

export type BagNotExistedBeforeScreenRouteProp = RouteProp<
  RootStackParamList,
  "NotExistedBefore"
>;

export type BagNotExistedBeforeAirlineScreenRouteProp = RouteProp<
  RootStackParamList,
  "NotExistedBeforeAirline"
>;

export type BagDetailsScreenRouteProp = RouteProp<
  RootStackParamList,
  "BagDetails"
>;

export type StoreBagDetailsScreenRouteProp = RouteProp<
  RootStackParamList,
  "StoreBagDetails"
>;

export type LostRequestDetailsScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "LostRequestDetails"
>;

export type LostRequestDetailsScreenRouteProp = RouteProp<
  RootStackParamList,
  "LostRequestDetails"
>;

export type FlightsBagsSearchScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "FlightsBagsSearch"
>;

export type FlightsBagsSearchScreenRouteProp = RouteProp<
  RootStackParamList,
  "FlightsBagsSearch"
>;

export type MisroutedBagsScreenRouteProp = RouteProp<
  RootStackParamList,
  "MisroutedBags"
>;

export type UnidentifiedBagScreenRouteProp = RouteProp<
  RootStackParamList,
  "UnidentifiedBag"
>;

const Tab = createBottomTabNavigator<RootBottomTabParamList>();
const Stack = createStackNavigator<RootStackParamList>();

const renderTabIcon = (route: any, _: boolean, color: string) => {
  let iconName = "home";
  let iconType = IconType.Octicons;
  let size = 30;
  switch (route.name) {
    case SCREENS.BELTHOME:
    case SCREENS.RUSHHOME:
    case SCREENS.STORAGEHOME:
      iconName = "home";
      iconType = IconType.Octicons;
      size = responsiveStyles.scaleSize(28);
      break;
    case SCREENS.HISTORY:
      iconName = "history";
      iconType = IconType.MaterialCommunityIcons;
      size = responsiveStyles.scaleSize(26);
      break;
    case SCREENS.SCAN:
      iconName = "line-scan";
      iconType = IconType.MaterialCommunityIcons;
      size = responsiveStyles.scaleSize(24);
      break;
    case SCREENS.UNIDENTIFIEDBAGFORM:
      iconName = "suitcase";
      iconType = IconType.FontAwesome5;
      size = responsiveStyles.scaleSize(24);
      break;
    case SCREENS.STORAGE:
      iconName = "shopping-store";
      iconType = IconType.Fontisto;
      size = responsiveStyles.scaleSize(24);
      break;
    case SCREENS.MISROUTEDBAGS:
      iconName = "suitcase-alt";
      iconType = IconType.Fontisto;
      size = responsiveStyles.scaleSize(23);
      break;

    case SCREENS.UNIDENTIFIEDBAG:
      iconName = "lock-question";
      iconType = IconType.Fontisto;
      size = responsiveStyles.scaleSize(24);
      break;

    default:
      iconName = "home";
      iconType = IconType.Octicons;
      size = responsiveStyles.scaleSize(28);

      break;
  }
  return <Icon name={iconName} type={iconType} size={size} color={color} />;
};
const TabNavigation = ({ children }: { children: React.ReactNode }) => {
  // const scheme = useColorScheme();
  // const isDarkMode = scheme === "dark";
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color }) =>
          renderTabIcon(route, focused, color),
        tabBarActiveTintColor: palette.activeIcon,
        tabBarInactiveTintColor: palette.inActiveIcon,
        tabBarStyle: {
          // backgroundColor: isDarkMode ? palette.black : palette.lightGray,
          backgroundColor: palette.lightGray,
          height:
            Dimensions.get("screen").height < 650
              ? responsiveStyles.height(12)
              : responsiveStyles.height(10),
          paddingVertical: responsiveStyles.height(2),
        },
        tabBarLabelStyle: {
          marginBottom: responsiveStyles.height(2),
          fontWeight: "400",
          fontSize: responsiveStyles.fontSize(12),
          fontFamily: fonts.poppins.regular,
        },
      })}
    >
      {children}
    </Tab.Navigator>
  );
};

const hasUserRole = (
  roles: { name?: string }[] | undefined,
  roleName: string,
) => !!roles?.some((role) => role.name?.toLowerCase() === roleName);

const BeltTabNavigation = () => {
  const { userInfo } = useSelector((state: RootState) => state.userInfo);
  const isRush = hasUserRole(userInfo?.role, "rush");
  const isStore = hasUserRole(userInfo?.role, "store");

  return (
    <TabNavigation>
      <>
        <Tab.Screen
          name={SCREENS.BELTHOME}
          component={HomeScreen}
          options={{ title: localStrings.homeTab }}
        />
        <Tab.Screen
          name={SCREENS.USERHISTORY}
          component={UserHistoryScreen}
          options={{ title: localStrings.historyTab }}
        />
        <Tab.Screen
          name={SCREENS.SCAN}
          component={ScanScreen}
          options={{
            title: localStrings.rushTab,
            tabBarButton: () => null,
            tabBarItemStyle: { display: "none" },
          }}
        />
        {isRush ? (
          <>
            <Tab.Screen
              name={SCREENS.UNIDENTIFIEDBAGFORM}
              component={UnidetifiedBagForm}
              options={{ title: localStrings.UnidentifiedBag }}
            />
            <Tab.Screen
              name={SCREENS.MISROUTEDBAGS}
              component={MisroutedBags}
              options={{ title: localStrings.misroutedBags }}
            />
          </>
        ) : null}
        {isStore ? (
          <Tab.Screen
            name={SCREENS.STORAGE}
            component={StorageScreen}
            options={{ title: localStrings.storage }}
          />
        ) : null}
      </>
    </TabNavigation>
  );
};

const UnloadedRXAndLeftBehindTabNavigation = () => {
  const route =
    useRoute<RouteProp<RootStackParamList, "Unloaded/LeftBehind">>();
  return (
    <TabNavigation>
      <>
        <Tab.Screen
          name={SCREENS.UNLOADEDRXANDLEFTBEHIND}
          component={UnloadedAndLeftBehindBags}
          options={{ title: localStrings.homeTab }}
          initialParams={{
            type:
              route.params.type === "leftBehind" ? "leftBehind" : "unloaded",
          }}
        />
        <Tab.Screen
          name={SCREENS.UNLOADEDRXANDLEFTBEHINDHISTORY}
          component={UserUnLoadedOrLeftBehindHistory}
          options={{ title: localStrings.historyTab }}
        />
      </>
    </TabNavigation>
  );
};

const RushTabNavigation = () => {
  const { userInfo } = useSelector((state: RootState) => state.userInfo);
  const isRush = hasUserRole(userInfo?.role, "rush");
  const isStore = hasUserRole(userInfo?.role, "store");

  return (
    <TabNavigation>
      <Tab.Screen
        name={SCREENS.SCAN}
        component={ScanScreen}
        options={{
          title: localStrings.rushTab,
          tabBarButton: () => null,
          tabBarItemStyle: { display: "none" },
        }}
      />
      {isRush ? (
        <Tab.Screen
          name={SCREENS.UNIDENTIFIEDBAGFORM}
          component={UnidetifiedBagForm}
          options={{ title: localStrings.UnidentifiedBag }}
        />
      ) : null}
      <Tab.Screen
        name={SCREENS.HISTORY}
        component={HistoryScreen}
        options={{ title: localStrings.historyTab }}
      />
      {isRush ? (
        <Tab.Screen
          name={SCREENS.MISROUTEDBAGS}
          component={MisroutedBags}
          options={{ title: localStrings.misroutedBags }}
        />
      ) : null}
      {isStore ? (
        <Tab.Screen
          name={SCREENS.STORAGE}
          component={StorageScreen}
          options={{ title: localStrings.storage }}
        />
      ) : null}
    </TabNavigation>
  );
};

const StorageTabNavigation = () => {
  const { userInfo } = useSelector((state: RootState) => state.userInfo);
  const isRush = hasUserRole(userInfo?.role, "rush");

  return (
    <TabNavigation>
      <Tab.Screen
        name={SCREENS.STORAGE}
        component={StorageScreen}
        options={{ title: localStrings.storage }}
      />
      {isRush ? (
        <>
          <Tab.Screen
            name={SCREENS.UNIDENTIFIEDBAGFORM}
            component={UnidetifiedBagForm}
            options={{ title: localStrings.UnidentifiedBag }}
          />
          <Tab.Screen
            name={SCREENS.MISROUTEDBAGS}
            component={MisroutedBags}
            options={{ title: localStrings.misroutedBags }}
          />
        </>
      ) : null}
      <Tab.Screen
        name={SCREENS.HISTORY}
        component={HistoryScreen}
        options={{ title: localStrings.historyTab }}
      />
    </TabNavigation>
  );
};

const AuthNavigation = () => {
  const { userInfo } = useSelector((state: RootState) => state.userInfo);
  const isBelt = useRef<boolean | undefined>(undefined);
  const isStorage = useRef<boolean | undefined>(undefined);
  const isUnloaded = useRef<boolean | undefined>(undefined);
  const isLeftBehind = useRef<boolean | undefined>(undefined);
  const isDriver = useRef<boolean | undefined>(undefined);
  if (userInfo?.role) {
    isStorage.current =
      !!userInfo?.role?.find((r) => r.name.toLowerCase() === "store") || false;

    isBelt.current =
      !!userInfo?.role?.find((r) => r.name.toLowerCase() === "belt") || false;
    isUnloaded.current =
      !!userInfo?.role?.find((r) => r.name.toLowerCase() === "unloded_rx") ||
      false;

    isLeftBehind.current =
      !!userInfo?.role?.find((r) => r.name.toLowerCase() === "left_behind") ||
      false;
    isDriver.current =
      !!userInfo?.role?.find((r) => r.name.toLowerCase() === "driver") ||
      false;
  }
  const auth = useAuth();
  const { redirect } = useRedirection();
  useEffect(() => {
    if (
      !_.isUndefined(isUnloaded.current) &&
      !_.isUndefined(isLeftBehind.current) &&
      !_.isUndefined(isDriver.current) &&
      !_.isUndefined(isStorage.current) &&
      !_.isUndefined(isBelt.current)
    ) {
      redirect({
        isBelt: isBelt.current,
        isStore: isStorage.current,
        isLeftBehind: isLeftBehind.current,
        isUnloaded: isUnloaded.current,
        isDriver: isDriver.current,
        isLoggedIn: !!auth.state?.userToken,
      });
    }
  }, [
    isUnloaded.current,
    isLeftBehind.current,
    isStorage.current,
    isBelt.current,
    !!auth.state?.userToken,
    userInfo,
  ]);
  useEffect(() => {
    return () => {
      isUnloaded.current = undefined;
      isLeftBehind.current = undefined;
      isStorage.current = undefined;
      isBelt.current = undefined;
      isDriver.current = undefined;
    };
  }, []);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <>
        <Stack.Screen
          name={SCREENS.SCANNING}
          component={Scanning}
          initialParams={{
            type: isDriver?.current ? "scanCar" : "scanBelt",
            withBack: false,
            title: `${localStrings.scanQrCode} ${
              isDriver?.current
                ? localStrings.forCar
                : isBelt?.current
                ? localStrings.forBelt
                : localStrings.forStore
            }`,
          }}
        />
        <Stack.Screen name={SCREENS.BELTHOME} component={BeltTabNavigation} />
        <Stack.Screen
          name={SCREENS.UNLOADEDRXANDLEFTBEHINDHOME}
          component={UnloadedRXAndLeftBehindTabNavigation}
        />
        <Stack.Screen
          name={SCREENS.ADDLEFTBEHINDORUNLOEDEDFORM}
          component={UnloadedAndLeftBehindForm}
        />
        <Stack.Screen
          name={SCREENS.STORAGEHOME}
          component={StorageTabNavigation}
        />
        <Stack.Screen name={SCREENS.RUSHHOME} component={RushTabNavigation} />
        <Stack.Screen name={SCREENS.DRIVERHOME} component={DriverHome} />
        <Stack.Screen name={SCREENS.TRIPDETAILS} component={TripDetails} />
        <Stack.Screen
          name={SCREENS.DELIVERYREQUESTDETAILS}
          component={DeliveryRequestDetails}
        />
        <Stack.Screen
          name={SCREENS.DELIVERYREQUESTBAGDETAILS}
          component={DeliveryRequestBagDetails}
        />
        <Stack.Screen
          name={SCREENS.LOSTREQUESTDETAILS}
          component={LostRequestDetails}
        />
        <Stack.Screen name={SCREENS.STORAGESEARCH} component={StorageSearch} />
        <Stack.Screen
          name={SCREENS.NOTESISTEDBEFORE}
          component={AssignNotExistedBags}
        />
        <Stack.Screen
          name={SCREENS.NOTESISTEDBEFOREAIRLINE}
          component={AssignNotExistedBagsAirline as any}
        />
        <Stack.Screen
          name={SCREENS.SECTIONDETAILS}
          component={SectionDetails}
        />
        <Stack.Screen name={SCREENS.STOREAIRLINES} component={StoreAirlines} />
        <Stack.Screen name={SCREENS.STOREFLIGHTS} component={StoreFlights} />
        <Stack.Screen name={SCREENS.BAGDETAILS} component={BagDetails} />
        <Stack.Screen name={SCREENS.STOREDELIVER} component={StoreDeliver} />
        <Stack.Screen
          name={SCREENS.STOREBAGDETAILS}
          component={StoreBagDetails}
        />
        <Stack.Screen name={SCREENS.FLIGHTDETAILS} component={FlightsDetails} />
        <Stack.Screen
          name={SCREENS.FLIGHTSBAGSSEARCH}
          component={FlightsBagsSearch}
        />
        <Stack.Screen name={SCREENS.SUCCESSQRGATE} component={SuccessQrGate} />
        <Stack.Screen
          name={SCREENS.UNIDENTIFIEDBAG}
          component={UnidentifiedBag}
        />
      </>
    </Stack.Navigator>
  );
};
const bagsPermissions = [
  "lost-requests.store",
  "store-bags.index",
  "store-bags.update",
  "store-bags.show",
  "store-bags.destroy",
  "lost-requests.assignBags",
  "store-bags.store",
];
export const getIsRushBagView = (permissionsList?: Permission[]) => {
  return permissionsList?.filter(
    (item) => !bagsPermissions?.includes(item?.name),
  );
};

const toastConfig = {
  success: (props: any) => (
    <BaseToast
      {...props}
      text1NumberOfLines={2}
      text2NumberOfLines={2}
      style={styles.inlineStyle1}
    />
  ),
  error: (props: any) => (
    <ErrorToast {...props} text1NumberOfLines={2} text2NumberOfLines={2} />
  ),
};
const Navigation = () => {
  const auth = useAuth();

  React.useEffect((): any => {
    return () => {
      isReadyRef.current = false;
    };
  }, []);

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        isReadyRef.current = true;
      }}
      theme={LightTheme}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {auth.state?.userToken
          ? (() => {
              return (
                <Stack.Screen
                  name={SCREENS.AUTHNAVIGATION}
                  component={AuthNavigation}
                />
              );
            })()
          : (() => {
              return (
                <>
                  <Stack.Screen name={SCREENS.LOGIN} component={LoginScreen} />
                  <Stack.Screen
                    name={SCREENS.NEEDHELP}
                    component={NeedHelpScreen}
                  />
                  <Stack.Screen
                    name={SCREENS.NeedHelpSuccess}
                    component={NeedHelpSuccess}
                  />
                </>
              );
            })()}
      </Stack.Navigator>
      <Toast config={toastConfig} />
    </NavigationContainer>
  );
};


const styles = StyleSheet.create({

  inlineStyle1: { borderColor: "green" },
});

export default Navigation;
