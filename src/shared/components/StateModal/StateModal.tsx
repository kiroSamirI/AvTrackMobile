import React, { FC, useEffect, useState } from "react";
import { Dimensions, Image, Modal, StyleSheet, View } from "react-native";

import { AxiosError } from "axios";
import Text from "@shared-components/TextWrapper/TextWrapper";
import LottieView from "lottie-react-native";
import { images, lotties } from "@theme/themes";
import Button from "@shared-components/Button";
import fonts from "@fonts";

type CustomError =
  | (Error & {
      title?: string;
      subTitle?: string;
      primaryButtonProps?: { title: string; onPress: () => void };
      secondaryButtonProps?: { title: string; onPress: () => void };
      error?: Error | Partial<AxiosError> | null;
    })
  | (Partial<AxiosError> & {
      title?: string;
      subTitle?: string;
      primaryButtonProps?: { title: string; onPress: () => void };
      secondaryButtonProps?: { title: string; onPress: () => void };
      error?: Error | Partial<AxiosError> | null;
    });

interface StateModalProps {
  isLoading?: boolean;
  onSuccess?: () => void;
  error?: CustomError;
  children?: React.ReactNode;
  data?: any;
  warn?: {
    primaryButtonProps?: { title: string; onPress: () => void };
    secondaryButtonProps?: {
      title: string;
      onPress: () => void;
      disabled?: boolean;
    };
  } | null;
  header?: string;
  shouldBeVisible?: boolean;
  withTimeOut?: boolean;
  ExtraChild?: React.ReactNode;
}

const Success = ({
  setModalVisible,
  onSuccess,
  withTimeOut = true,
}: {
  setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
  onSuccess?: () => void;
  withTimeOut?: boolean;
}) => {
  if (withTimeOut) {
    setTimeout(() => {
      setModalVisible(false);
      onSuccess?.();
    }, 2000);
  } else {
    setModalVisible(false);
    onSuccess?.();
  }
  return (
    <View>
      <LottieView
        source={lotties.success}
        autoPlay
        loop
        progress={1}
        cacheComposition={false}
        style={styles.successAnimation}
      />
    </View>
  );
};

const Error = ({
  error,
  setModalVisible,
}: {
  error: CustomError;
  setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  return (
    <View style={styles.errorContainer}>
      <Image source={lotties.error} style={styles.errorImage} />
      <Text
        fontFamily={fonts.poppins.bold}
        style={styles.errorTitle}
      >
        {error?.title}
      </Text>
      <Text
        fontFamily={fonts.poppins.regular}
        style={styles.errorSubtitle}
      >
        {error?.subTitle}
      </Text>
      {error.primaryButtonProps ? (
        <Button
          onPress={() => {
            error.primaryButtonProps?.onPress();
            setModalVisible(false);
          }}
        >
          <Text
            style={styles.buttonText}
            fontFamily={fonts.poppins.semiBold}
            color="white"
          >
            {error.primaryButtonProps?.title}
          </Text>
        </Button>
      ) : null}
      {error.secondaryButtonProps ? (
        <Button>
          <Text
            style={styles.buttonText}
            fontFamily={fonts.poppins.semiBold}
            color="white"
          >
            {error.primaryButtonProps?.title}
          </Text>
        </Button>
      ) : null}
    </View>
  );
};

export const Loading = (customStyle?: object) => {
  return (
    <View>
      <LottieView
        source={lotties.loading}
        autoPlay
        loop
        progress={1}
        cacheComposition={false}
        style={[styles.loadingAnimation, customStyle || {}]}
      />
    </View>
  );
};

const StateModal: FC<StateModalProps> = ({
  error,
  isLoading,
  data,
  warn,
  header,
  onSuccess,
  children,
  withTimeOut = true,
}) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  useEffect(() => {
    if (error?.error || isLoading || data || warn) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [error, isLoading, data, warn]);

  return (
    <View style={styles.modalWrapper}>
      <Modal
        presentationStyle="formSheet"
        animationType="fade"
        transparent
        statusBarTranslucent
        visible={isVisible}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {isLoading ? <Loading /> : null}
            {error?.error ? (
              <Error error={error} setModalVisible={setIsVisible} />
            ) : null}
            {data ? (
              <Success
                onSuccess={onSuccess!}
                setModalVisible={setIsVisible}
                withTimeOut={withTimeOut}
              />
            ) : null}
            {warn && !isLoading && !data ? (
              <>
                <Image source={images.warn} />

                <Text
                  fontFamily={fonts.poppins.extraBold}
                  style={styles.buttonText}
                >
                  Warning!
                </Text>

                <Text
                  fontFamily={fonts.poppins.medium}
                  style={styles.warningMessage}
                >
                  {header
                    ? header
                    : "Are you sure exiting scanning process with out finish ?"}
                </Text>
                {children}
                {warn?.primaryButtonProps ? (
                  <Button
                    onPress={() => {
                      warn?.primaryButtonProps?.onPress();
                      setIsVisible(false);
                    }}
                    customStyle={{
                      marginTop: 10,
                    }}
                  >
                    <Text
                      style={styles.buttonText}
                      fontFamily={fonts.poppins.semiBold}
                      color="white"
                    >
                      {warn?.primaryButtonProps?.title}
                    </Text>
                  </Button>
                ) : null}
                {warn?.secondaryButtonProps ? (
                  <Button
                    onPress={() => {
                      warn?.secondaryButtonProps?.onPress();
                      setIsVisible(false);
                    }}
                    disabled={warn?.secondaryButtonProps?.disabled}
                    customStyle={{
                      ...styles.secondaryButton,
                      ...(warn?.secondaryButtonProps?.disabled
                        ? styles.secondaryButtonDisabled
                        : {}),
                    }}
                  >
                    <Text
                      style={styles.buttonText}
                      fontFamily={fonts.poppins.semiBold}
                      color={
                        warn?.secondaryButtonProps?.disabled
                          ? "#9E9E9E"
                          : "#002788"
                      }
                    >
                      {warn?.secondaryButtonProps?.title}
                    </Text>
                  </Button>
                ) : null}
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default StateModal;

const styles = StyleSheet.create({
  successAnimation: {
    width: 150,
    height: 150,
    marginHorizontal: Dimensions.get("screen").width * 0.17,
  },
  errorContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  errorImage: {
    width: 150,
    height: 150,
  },
  errorTitle: {
    textAlign: "center",
    marginVertical: 10,
    fontSize: 22,
  },
  errorSubtitle: {
    textAlign: "center",
    marginBottom: 20,
  },
  buttonText: {
    fontSize: 16,
  },
  loadingAnimation: {
    width: 100,
    height: 100,
    marginHorizontal: Dimensions.get("screen").width * 0.23,
  },
  modalWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    marginTop: 22,
  },
  modalContent: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  warningMessage: {
    fontSize: 16,
    textAlign: "center",
  },
  secondaryButton: {
    backgroundColor: "white",
    borderColor: "#002788",
    borderWidth: 1.5,
    marginTop: 10,
  },
  secondaryButtonDisabled: {
    borderColor: "#BDBDBD",
    opacity: 0.6,
  },
});
