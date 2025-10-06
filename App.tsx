/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from "react";
import { Provider as PaperProvider } from "react-native-paper";
import AppNavigator from "./src/navigation/Navigator";
import AppProviders from "./src/context/AppProvider"

export default function App() {
  return (
    <PaperProvider>
      <AppProviders>
        <AppNavigator />
      </AppProviders>
    </PaperProvider>
  );
}

