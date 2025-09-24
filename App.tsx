import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
// import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

// Screens
import { JobExpensesScreen } from './src/screens/JobExpensesScreen';
import { AddExpenseScreen } from './src/screens/AddExpenseScreen';
import { ReceiptReviewScreen } from './src/screens/ReceiptReviewScreen';
import { LineItemSplittingScreen } from './src/screens/LineItemSplittingScreen';

// Types
export type RootStackParamList = {
  JobExpenses: { jobId: string };
  AddExpense: undefined;
  ReceiptReview: {
    imageUri: string;
    extractedData: any;
    originalText: string;
    confidence: number;
  };
  LineItemSplitting: {
    imageUri: string;
    lineItems: any[];
    vendor: string;
    total: number;
    originalText: string;
  };
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <View style={styles.container}>
      {/* <StatusBar style="dark" /> */}
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="JobExpenses"
          screenOptions={{
            headerShown: false,
            gestureEnabled: true,
            cardStyleInterpolator: ({ current, layouts }) => {
              return {
                cardStyle: {
                  transform: [
                    {
                      translateX: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [layouts.screen.width, 0],
                      }),
                    },
                  ],
                },
              };
            },
          }}
        >
          <Stack.Screen 
            name="JobExpenses" 
            component={JobExpensesScreen}
            initialParams={{ jobId: 'job-1' }} // Demo with Smith Residence
          />
          <Stack.Screen 
            name="AddExpense" 
            component={AddExpenseScreen}
          />
              <Stack.Screen
                name="ReceiptReview"
                component={ReceiptReviewScreen}
              />
              <Stack.Screen
                name="LineItemSplitting"
                component={LineItemSplittingScreen}
              />
            </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
