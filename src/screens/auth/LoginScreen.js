/* eslint-disable react-native/no-inline-styles */
import React, { useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { Card, TextInput, Button, Title, Paragraph } from "react-native-paper";
import LinearGradient from "react-native-linear-gradient";
import axios from "axios";
import colors from "../../theme/Colors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuthContext } from "../../context/Auth";

export default function LoginScreen({ navigation }) {
    const { readUserProfile } = useAuthContext()
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Error", "Enter email & password");
            return;
        }
        console.log("email ==>", email)
        console.log("Password ==>", password)
        try {
            setLoading(true);

            const response = await axios.post("https://guard-hosue-server.vercel.app/auth/login", {
            // const response = await axios.post("https://guard-hosue-server.vercel.app/auth/login", {
                email: email.trim(),
                password: password.trim(),
            });

            setLoading(false);

            if (response.status === 200) {
                const { token } = response.data;
                console.log("token ==>", token)

                // ✅ Save JWT in AsyncStorage
                await AsyncStorage.setItem("jwt", token);

                // ✅ Load user profile into AuthContext
                await readUserProfile({ token });

                // navigation.replace("Home");
            }
        } catch (error) {
            console.log("error ==>", error)
            setLoading(false);
            if (error.response) {
                Alert.alert("Login Failed", error.response.data.message || "Invalid credentials");
            } else {
                Alert.alert("Error", "Something went wrong. Please try again.");
            }
        }
    };

    return (
        <View style={styles.container}>
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.title}>Guard House 🏠</Title>
                    <Paragraph style={styles.subtitle}>Login to continue</Paragraph>

                    <TextInput
                        label="Email"
                        mode="outlined"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        style={styles.input}
                        textColor={colors.primary}
                        theme={{
                            colors: {
                                primary: colors.primary,
                                placeholder: colors.secondary,
                            },
                        }}
                    />

                    <TextInput
                        label="Password"
                        mode="outlined"
                        value={password}
                        secureTextEntry
                        onChangeText={setPassword}
                        style={styles.input}
                        textColor={colors.primary}
                        theme={{
                            colors: {
                                primary: colors.primary,
                                placeholder: colors.secondary,
                            },
                        }}
                    />

                    <LinearGradient
                        colors={[colors.primary, colors.secondary]}
                        style={styles.gradientButton}
                    >
                        <Button
                            mode="text"
                            onPress={handleLogin}
                            loading={loading}
                            disabled={loading}
                            labelStyle={{
                                color: colors.lightCyan,
                                fontSize: 16,
                                fontWeight: "bold",
                            }}
                            style={{ width: "100%" }}
                        >
                            {loading ? "Logging in..." : "Login"}
                        </Button>
                    </LinearGradient>
                </Card.Content>
            </Card>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        backgroundColor: colors.secondary,
    },
    card: {
        width: "100%",
        borderRadius: 20,
        elevation: 6,
        padding: 20,
        backgroundColor: "#fff",
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: colors.primary,
        textAlign: "center",
    },
    subtitle: {
        fontSize: 14,
        color: colors.secondary,
        textAlign: "center",
        marginBottom: 20,
    },
    input: {
        marginBottom: 15,
        borderRadius: 10,
        backgroundColor: "#f9f9f9",
    },
    gradientButton: {
        borderRadius: 10,
        marginTop: 10,
        overflow: "hidden",
    },
});
