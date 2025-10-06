/* eslint-disable react-native/no-inline-styles */

/* eslint-disable react/no-unstable-nested-components */
import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from "react-native";
import {
    createDrawerNavigator,
    DrawerContentScrollView,
    DrawerItem,
} from "@react-navigation/drawer";
import { Avatar } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useAuthContext } from "../context/Auth";
import axios from "axios";

const Drawer = createDrawerNavigator();

/* ----------------- 🏠 DASHBOARD SCREEN ------------------ */
function Dashboard() {
    const { getApiConfig } = useAuthContext();
    const [shiftData, setShiftData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState("pending");

    // ✅ Fetch Shift Data
    useEffect(() => {
        const fetchShift = async () => {
            try {
                const config = await getApiConfig();
                const res = await axios.get(`https://guard-hosue-server.vercel.app/schedules/single-shift`, config);
                setShiftData(res.data.shift);
                setStatus(res.data.shift.status);
            } catch (err) {
                // console.error("API Error ====>:", err.response?.data?.message);
                Alert.alert(err.response?.data?.message);

            } finally {
                setLoading(false);
            }
        };
        fetchShift();
    }, [getApiConfig]);

    // ✅ Check-In API call
    const handleCheckIn = async () => {
        if (!shiftData?.id) return;
        try {
            const config = await getApiConfig();
            const res = await axios.post(`http://192.168.100.144:8000/schedules/checkIn/${shiftData._id}`, config);
            setStatus("checkIn");
            setShiftData({ ...shiftData, status: res.data.schedule.status });
            Alert.alert("✅ Checked In", "You have successfully checked in!");
        } catch (err) {
            console.error("Check-in failed ====>:", err.response?.data?.message);
            console.error("Check-in failed:", err.message);
            Alert.alert("Error", "Failed to check in. Please try again.");
        }
    };

    // ✅ Check-Out API call
    const handleCheckOut = async () => {
        // if (!shiftData?.id) return;
        try {
            const config = await getApiConfig();
            console.log('config', config)
            const res = await axios.post(`https://guard-hosue-server.vercel.app/schedules/checkout/${shiftData._id}`, config);
            setStatus("checkOut");
            setShiftData({ ...shiftData, status: res.data.schedule.status });
            Alert.alert("✅ Checked Out", "You have successfully checked out!");
        } catch (err) {
            console.error("Check-out failed:", err.message);
            console.error("Check-in failed ====>:", err.response?.data?.message);
            Alert.alert("Error", "Failed to check out. Please try again.");
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#0077B6" />
                <Text style={{ marginTop: 10, color: "#0077B6" }}>
                    Loading shift data...
                </Text>
            </View>
        );
    }

    if (!shiftData) {
        return (
            <View style={styles.center}>
                <Text style={{ color: "#F44336", fontSize: 16 }}>
                    No shift data available.
                </Text>
            </View>
        );
    }

    const { site, company, start, end, breakHours } = shiftData;

    return (
        <View style={styles.center}>
            {/* Shift Card */}
            <View style={styles.shiftCard}>
                <Text style={styles.cardTitle}>🏢 {company}</Text>
                <Text style={styles.cardSub}>📍 Site: {site}</Text>
                <Text style={styles.cardInfo}>
                    🕒 Start: {new Date(start.time).toLocaleString()}
                </Text>
                <Text style={styles.cardInfo}>
                    🕔 End: {new Date(end.time).toLocaleString()}
                </Text>
                <Text style={styles.cardInfo}>☕ Break Hours: {breakHours}</Text>

                <Text style={styles.cardStatus}>
                    Current Status:{" "}
                    <Text
                        style={{
                            color:
                                status === "checkIn"
                                    ? "green"
                                    : status === "checkOut"
                                        ? "red"
                                        : "gray",
                            fontWeight: "bold",
                        }}
                    >
                        {status.toUpperCase()}
                    </Text>
                </Text>

                {/* ✅ Two Buttons inside the card */}
                <View style={styles.buttonRow}>
                    <TouchableOpacity
                        style={[
                            styles.smallButton,
                            {
                                backgroundColor:
                                    status === "checkIn" || status === "checkOut"
                                        ? "#9E9E9E"
                                        : "#4CAF50",
                            },
                        ]}
                        disabled={status === "checkIn" || status === "checkOut"}
                        onPress={handleCheckIn}
                    >
                        <Text style={styles.buttonText}>Check In</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.smallButton,
                            {
                                backgroundColor:
                                    status === "checkOut" || status === "pending"
                                        ? "#9E9E9E"
                                        : "#F44336",
                            },
                        ]}
                        disabled={status === "pending" || status === "checkOut"}
                        onPress={handleCheckOut}
                    >
                        <Text style={styles.buttonText}>Check Out</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

/* ----------------- ⚙️ SETTINGS SCREEN ------------------ */
function Settings() {
    return (
        <View style={styles.center}>
            <Text style={styles.title}>⚙️ Settings</Text>
        </View>
    );
}

/* ----------------- 📱 CUSTOM DRAWER ------------------ */
function CustomDrawerContent(props) {
    const { user, handleLogout } = useAuthContext();

    return (
        <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
            {/* User Profile */}
            <View style={styles.profileSection}>
                <Avatar.Image
                    size={70}
                    source={{ uri: `${user.photoURL}` }}
                    style={{ backgroundColor: "#E0E0E0" }}
                />
                <Text style={styles.name}>{user.fullName}</Text>
                <Text style={styles.email}>{user.email}</Text>
            </View>

            {/* Drawer Items */}
            <View style={{ flex: 1, marginTop: 20 }}>
                <DrawerItem
                    label="Home"
                    icon={({ color, size }) => (
                        <Icon name="view-dashboard-outline" color={color} size={size} />
                    )}
                    onPress={() => props.navigation.navigate("Guard House")}
                />
                <DrawerItem
                    label="Settings"
                    icon={({ color, size }) => (
                        <Icon name="cog-outline" color={color} size={size} />
                    )}
                    onPress={() => props.navigation.navigate("Settings")}
                />
            </View>

            {/* Logout Button */}
            <View style={styles.logoutSection}>
                <DrawerItem
                    label="Logout"
                    icon={({ size }) => <Icon name="logout" color="red" size={size} />}
                    labelStyle={{ color: "red" }}
                    onPress={async () => {
                        await handleLogout();
                        props.navigation.replace("Login");
                    }}
                />
            </View>
        </DrawerContentScrollView>
    );
}

/* ----------------- 🌍 MAIN HOME COMPONENT ------------------ */
export default function HomeScreen() {
    return (
        <Drawer.Navigator
            drawerContent={(props) => <CustomDrawerContent {...props} />}
            screenOptions={{
                headerStyle: { backgroundColor: "#0077B6" },
                headerTintColor: "#fff",
                drawerActiveBackgroundColor: "#0077B6",
                drawerActiveTintColor: "#fff",
                drawerInactiveTintColor: "#333",
            }}
        >
            <Drawer.Screen name="Guard House" component={Dashboard} />
            <Drawer.Screen name="Settings" component={Settings} />
        </Drawer.Navigator>
    );
}

/* ----------------- 🎨 STYLES ------------------ */
const styles = StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f8f8f8",
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 20,
        color: "#03045E",
    },
    profileSection: {
        alignItems: "center",
        marginVertical: 20,
    },
    name: {
        marginTop: 10,
        fontSize: 18,
        fontWeight: "bold",
        color: "#03045E",
    },
    email: {
        fontSize: 14,
        color: "#555",
    },
    logoutSection: {
        borderTopWidth: 1,
        borderTopColor: "#ccc",
        paddingTop: 10,
        marginBottom: 10,
    },
    shiftCard: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        width: "90%",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#03045E",
        marginBottom: 5,
    },
    cardSub: {
        fontSize: 16,
        color: "#0077B6",
        marginBottom: 10,
    },
    cardInfo: {
        fontSize: 14,
        color: "#333",
        marginBottom: 4,
    },
    cardStatus: {
        fontSize: 16,
        fontWeight: "600",
        marginTop: 10,
        marginBottom: 15,
    },
    buttonRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    smallButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: "center",
        marginHorizontal: 5,
    },
    buttonText: {
        fontSize: 16,
        color: "#fff",
        fontWeight: "bold",
    },
});
