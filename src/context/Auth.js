// import React, {
//     useState,
//     useEffect,
//     useCallback,
//     createContext,
//     useContext,
//     useReducer,
// } from "react";
// import axios from "axios";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { Alert } from "react-native";

// const AuthContext = createContext();

// const initialState = {
//     isAuth: false,
//     isSuperAdmin: false,
//     isAdmin: false,
//     isOwner: false,
//     isSuperAdminOrOwner: false,
//     user: {}
// };

// const reducer = (state, { type, payload }) => {
//     switch (type) {
//         case "SET_LOGGED_IN":
//             const { user } = payload;
//             const isSuperAdmin = user.roles?.includes("superAdmin");
//             const isAdmin = user.roles?.includes("admin");
//             const isOwner = user.roles?.includes("owner");
//             const isSuperAdminOrOwner = user.roles?.some((role) =>
//                 ["superAdmin", "admin"].includes(role)
//             );

//             return {
//                 ...state,
//                 isAuth: true,
//                 user,
//                 isSuperAdmin,
//                 isAdmin,
//                 isOwner,
//                 isSuperAdminOrOwner,
//             };

//         case "SET_PROFILE":
//             return { ...state, ...payload };

//         case "SET_LOGGED_OUT":
//             return initialState;

//         default:
//             return state;
//     }
// };

// export default function AuthProvider({ children }) {
//     const [state, dispatch] = useReducer(reducer, initialState);
//     const [isAppLoading, setIsAppLoading] = useState(true);

//     const getApiConfig = async () => {
//         const token = await AsyncStorage.getItem("jwt");
//         return { headers: { Authorization: `Bearer ${token}` } };
//     };

//     const readUserProfile = useCallback(async (data) => {
//         try {
//             const { token } = data;
//             const config = { headers: { Authorization: `Bearer ${token}` } };
//             const res = await axios.get("http://192.168.100.10:8000/auth/user", config);
//             if (res.status === 200) {
//                 let user = { ...res.data.user };
//                 console.log("UserData ====>", user)
//                 dispatch({ type: "SET_LOGGED_IN", payload: { user } });
//             }
//         } catch (error) {
//             console.log("Profile fetch error:", error);
//             await AsyncStorage.removeItem("jwt");
//         } finally {
//             setIsAppLoading(false);
//         }
//     }, []);

//     useEffect(() => {
//         (async () => {
//             const token = await AsyncStorage.getItem("jwt");
//             if (token) {
//                 readUserProfile({ token });
//             } else {
//                 setTimeout(() => setIsAppLoading(false), 500);
//             }
//         })();
//     }, [readUserProfile]);

//     const handleLogout = async () => {
//         await AsyncStorage.removeItem("jwt");
//         dispatch({ type: "SET_LOGGED_OUT" });
//         Alert.alert("Success", "Logout successful");
//     };

//     return (
//         <AuthContext.Provider
//             value={{ ...state, dispatch, isAppLoading, handleLogout, readUserProfile, getApiConfig }}
//         >
//             {children}
//         </AuthContext.Provider>
//     );
// }

// export const useAuthContext = () => useContext(AuthContext);


import React, {
    useState,
    useEffect,
    useCallback,
    createContext,
    useContext,
    useReducer,
} from "react";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";

const AuthContext = createContext();

const initialState = {
    isAuth: false,
    isSuperAdmin: false,
    isAdmin: false,
    isOwner: false,
    isSuperAdminOrOwner: false,
    user: {}
};

const reducer = (state, { type, payload }) => {
    switch (type) {
        case "SET_LOGGED_IN":
            const { user } = payload;
            const isSuperAdmin = user.roles?.includes("superAdmin");
            const isAdmin = user.roles?.includes("admin");
            const isOwner = user.roles?.includes("owner");
            const isSuperAdminOrOwner = user.roles?.some((role) =>
                ["superAdmin", "owner"].includes(role)   // ✅ fixed: owner not admin
            );

            return {
                ...state,
                isAuth: true,
                user,
                isSuperAdmin,
                isAdmin,
                isOwner,
                isSuperAdminOrOwner,
            };

        case "SET_LOGGED_OUT":
            return initialState;

        default:
            return state;
    }
};

export default function AuthProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, initialState);
    const [isAppLoading, setIsAppLoading] = useState(true);

    const getApiConfig = async () => {
        const token = await AsyncStorage.getItem("jwt");
        return { headers: { Authorization: `Bearer ${token}` } };
    };

    const readUserProfile = useCallback(async ({ token }) => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const res = await axios.get("https://guard-hosue-server.vercel.app/auth/user", config);
            if (res.status === 200) {
                let user = { ...res.data.user };
                // console.log("UserData ====>", user);
                dispatch({ type: "SET_LOGGED_IN", payload: { user } });
            }
        } catch (error) {
            console.log("Profile fetch error:", error);
            await AsyncStorage.removeItem("jwt");
        } finally {
            setIsAppLoading(false);
        }
    }, []);

    useEffect(() => {
        (async () => {
            const token = await AsyncStorage.getItem("jwt");
            if (token) {
                readUserProfile({ token });
            } else {
                setTimeout(() => setIsAppLoading(false), 500);
            }
        })();
    }, [readUserProfile]);

    const handleLogout = async () => {
        await AsyncStorage.removeItem("jwt");
        dispatch({ type: "SET_LOGGED_OUT" });
        Alert.alert("Success", "Logout successful");
    };

    return (
        <AuthContext.Provider
            value={{ ...state, dispatch, isAppLoading, handleLogout, readUserProfile, getApiConfig }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuthContext = () => useContext(AuthContext);

