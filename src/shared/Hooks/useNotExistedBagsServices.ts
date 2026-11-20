import { LostRequestService } from "@services/Apis/lostRequests";
import { useApiState } from "./useApiState";
import { StoreService } from "@services/Apis/store";

export type AssignDestination = "store" | "rush";

const useNotExistedBagsServices = () => {
  const _assignToStore = async (
    flightId?: string,
    areaId?: string,
    bagTagNo?: string,
  ) => {
    return await StoreService.addNotExistedBagToSection({
      bagTagNo,
      areaId,
      flightId,
    });
  };

  const _assignAsRush = async (flightId?: string, bagTagNo?: string) => {
    return await LostRequestService.assignNotExistedBagAsRush({
      bagTagNo,
      flightId,
    });
  };

  const { lazyApiCall: assignAsRush, state: assignAsRushState } = useApiState({
    apiCall: _assignAsRush,
    isLazy: true,
  });

  const { lazyApiCall: assignToStore, state: assignToStoreState } = useApiState(
    {
      apiCall: _assignToStore,
      isLazy: true,
    },
  );

  return {
    assignAsRush: {
      call: assignAsRush,
      state: assignAsRushState,
    },
    assignToStore: {
      call: assignToStore,
      state: assignToStoreState,
    },
  };
};

export default useNotExistedBagsServices;
