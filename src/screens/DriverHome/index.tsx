import React, { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { SCREENS } from "@shared-constants";
import Screen from "shared/screen/Screen";
import AVLogo from "@shared-components/AVLogo/AVLogo";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import { TripsService } from "@services/Apis/trips";
import { Trip } from "shared/@types/Trip";
import { localStrings } from "shared/localization";
import { responsiveStyles } from "utils/responsiveness/responsive";
import TripCard from "./components/TripCard";
import LogoutButton from "shared/components/LogoutButton/LogoutButton";
import { RootState } from "utils/store";

const DriverHome: React.FC = () => {
  const navigation = useNavigation<any>();
  const { userBelt } = useSelector((state: RootState) => state.belt.belt);
  const carId = userBelt?.qr_for?.pk;
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [endReached, setEndReached] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(1);

  const fetchTrips = useCallback(
    async (pageNumber: number) => {
      if (isLoading || !carId) return;
      setIsLoading(true);
      setError(null);
      try {
        const response = await TripsService.getTrips(pageNumber, carId);
        const newTrips = response?.data?.data || [];
        const pagination = response?.data?.pagination;

        if (pageNumber === 1) {
          setTrips(newTrips);
        } else {
          setTrips((prev) => [...prev, ...newTrips]);
        }
        setPage(pageNumber);
        setEndReached(
          pagination
            ? pagination.current_page >= pagination.total_pages
            : newTrips.length === 0,
        );
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, carId],
  );

  useFocusEffect(
    useCallback(() => {
      setTrips([]);
      setEndReached(false);
      setPage(1);
      fetchTrips(1);
    }, [carId]),
  );

  const handleRefresh = useCallback(() => {
    setTrips([]);
    setEndReached(false);
    setPage(1);
    fetchTrips(1);
  }, [fetchTrips]);

  const renderTripCard = ({ item }: { item: Trip }) => (
    <TripCard
      trip={item}
      onPress={() =>
        navigation.navigate(SCREENS.TRIPDETAILS, { tripId: item.pk })
      }
    />
  );

  return (
    <Screen
      withBack={false}
      headerLeftSideComponent={
        <AVLogo
          style={{
            width: responsiveStyles.width(24),
            resizeMode: "contain",
          }}
        />
      }
      headerRightSideComponent={<LogoutButton />}
    >
      <View style={styles.container}>
        <FlatListWithPagination
          list={trips}
          renderItem={renderTripCard}
          isListLoading={isLoading}
          endReached={endReached}
          getNext={fetchTrips}
          emptyMessage={localStrings.noTrips}
          error={error}
          onRefresh={handleRefresh}
          isRefreshing={isLoading && page === 1}
        />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default DriverHome;