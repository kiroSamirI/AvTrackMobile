import Button from "@shared-components/Button";
import { lotties } from "@theme/themes";
import LottieView from "lottie-react-native";
import React, { FunctionComponent, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { localStrings } from "shared/localization";

interface StepperProps {
  steps?: string[];
  stepViews?: React.ReactNode[];
  initialStep?: number;
  isLoading?: boolean;
  onStepChange?: (step: number) => void;
  onComplete?: () => void;
  onPrev?: (step: number) => void;
  stepsValid?: boolean[]; // Array of validation states for each step
}
const Stepper: FunctionComponent<StepperProps> = ({
  steps = ["1", "2", "3"],
  stepViews = [],
  isLoading,
  initialStep = 0,
  onPrev = () => {},
  onStepChange = () => {},
  onComplete = () => {},
  stepsValid = steps.map(() => true), // Default to all steps valid
}) => {
  const [currentStep, setCurrentStep] = useState(initialStep);

  // Function to determine if a step should be clickable
  const isStepClickable = (stepIndex: number) => {
    // Can only click the current step or a previous step that has been validated
    if (stepIndex === currentStep) return true;
    if (stepIndex < currentStep) return true;

    // Can only advance to next step if current step is valid
    if (stepIndex === currentStep + 1) return stepsValid[currentStep];

    // Cannot jump more than one step ahead
    return false;
  };

  const handleStepPress = (index: number) => {
    // Only allow clicking if the step is clickable
    if (isStepClickable(index)) {
      setCurrentStep(index);
      onStepChange(index);
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1 && stepsValid[currentStep]) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      onStepChange(nextStep);
    } else if (currentStep === steps.length - 1 && stepsValid[currentStep]) {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      onStepChange(prevStep);
      onPrev?.(prevStep);
    }
  };

  const renderCurrentStepView = () => {
    if (stepViews && stepViews.length > currentStep) {
      return stepViews[currentStep];
    }
    return null;
  };

  // Determine if the next/submit button should be disabled
  const isNextButtonDisabled = !stepsValid[currentStep];

  return (
    <View style={styles.container}>
      <View style={styles.stepsContainer}>
        {steps.map((step, index) => {
          // Determine step status
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          const isClickable = isStepClickable(index);
          const stepColor = isCompleted || isActive ? "#002788" : "#E0E0E0";

          return (
            <React.Fragment key={index}>
              {index > 0 && (
                <View
                  style={[
                    styles.line,
                    {
                      backgroundColor:
                        index <= currentStep && stepsValid[index - 1]
                          ? "#4285F4"
                          : "#E0E0E0",
                    },
                  ]}
                />
              )}

              <TouchableOpacity
                onPress={() => handleStepPress(index)}
                disabled={!isClickable}
                style={[
                  styles.stepCircle,
                  {
                    backgroundColor: stepColor,
                    opacity: isClickable ? 1 : 0.6,
                  },
                ]}
              >
                <Text style={[styles.stepText, { color: "#FFFFFF" }]}>
                  {step}
                </Text>
              </TouchableOpacity>

              {index < steps.length - 1 && (
                <View
                  style={[
                    styles.line,
                    {
                      backgroundColor:
                        index < currentStep && stepsValid[index]
                          ? "#4285F4"
                          : "#E0E0E0",
                    },
                  ]}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>
      <View style={styles.buttonsContainer}>
        {currentStep > 0 && (
          <Button customStyle={styles.navButton} onPress={handlePrev}>
            Previous
          </Button>
        )}

        <Button
          customStyle={
            isNextButtonDisabled || isLoading
              ? styles.disabledButton
              : styles.navButton
          }
          onPress={handleNext}
          disabled={isNextButtonDisabled || isLoading}
        >
          {currentStep < steps.length - 1
            ? localStrings.next
            : localStrings.submit}
        </Button>
      </View>
      {isLoading && (
        <View style={styles.inlineStyle1}>
          <LottieView
            source={lotties.loading}
            loop={true}
            style={styles.inlineStyle2}
            autoPlay={true}
            progress={1}
          />
        </View>
      )}
      <View style={styles.stepViewContainer}>{renderCurrentStepView()}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: 20,
  },
  stepsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  stepText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  line: {
    height: 2,
    flex: 1,
  },
  stepViewContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  navButton: {
    width: "45%",
    marginHorizontal: 5,
  },
  disabledButton: {
    width: "45%",
    marginHorizontal: 5,
    opacity: 0.6,
  },
  inlineStyle1: { justifyContent: "center", alignItems: "center" },
  inlineStyle2: { width: 70, height: 70 },
});

export default Stepper;
