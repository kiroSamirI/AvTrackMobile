import { useNavigation } from "@react-navigation/native";
import { SCREENS } from "@shared-constants";
import { BagNotExistedBeforeScreenNavigationProp } from "navigation";
import Logger from "utils/Logger";

declare const err: any;

export type AssignDestination = "store" | "rush";

interface NotExistedBagProps {
  assignDestination: AssignDestination;
  showToast?: (success: boolean, message?: string) => void;
}
//0123d2d5500
//0124d1d333
const useNotExistedBagsRedirection = ({
  assignDestination,
  showToast,
}: NotExistedBagProps) => {
  const navigation = useNavigation<BagNotExistedBeforeScreenNavigationProp>();

  const redirect = ({
    extraProps,
    airlineId,
    withPopTwo = false,
  }: {
    extraProps?: {
      showToast?: (success: boolean, message?: string) => void;
      bagTagNo: string;
      areaId?: string;
      flightId: string;
      lostRequestId?: string;
      isMisrouted?: boolean;
      airportId?: string;
    };
    airlineId: string;
    withPopTwo?: boolean;
  }) => {
    Logger.debug("useNotExistedBagsRedirection", { extraProps, airlineId });
    navigation.navigate(SCREENS.NOTESISTEDBEFORE, {
      destination: assignDestination,
      airlineId,
      extraProps,
      withPopTwo,
      showToast: extraProps?.showToast,
    });
  };

  const redirectAirline = ({
    extraProps,
  }: {
    extraProps?: {
      showToast?: (success: boolean, message?: string) => void;
      bagTagNo: string;
      areaId?: string;
      flightId: string;
      lostRequestId?: string;
      isMisrouted?: boolean;
      airportId?: string;
    };
  }) => {
    Logger.error("useNotExistedBagsRedirection", "Redirect airline failed", { err });

    navigation.navigate(SCREENS.NOTESISTEDBEFOREAIRLINE, {
      destination: assignDestination,
      extraProps,
      showToast: extraProps?.showToast,
    });
  };
  return {
    redirect,
    redirectAirline,
  };
};

export default useNotExistedBagsRedirection;
