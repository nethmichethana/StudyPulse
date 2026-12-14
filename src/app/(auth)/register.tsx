
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const { isDark } = useTheme();

  const colors = {
    background: isDark ? "#0F172A" : "#F8FAFC",
    surface: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#172554",
    secondary: isDark ? "#CBD5E1" : "#334155",
    muted: isDark ? "#94A3B8" : "#64748B",
    border: isDark ? "#475569" : "#E2E8F0",
    primary: isDark ? "#60A5FA" : "#2563EB",
  };

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert("Missing Details", "Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "Weak Password",
        "Password must contain at least 6 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password Mismatch", "Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await register(name, email, password);

      Alert.alert("Success", "Your account has been created!");
    } catch (error: any) {
      let message = "Something went wrong. Please try again.";

      if (error.code === "auth/email-already-in-use") {
        message = "This email is already registered.";
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      } else if (error.code === "auth/weak-password") {
        message = "Please choose a stronger password.";
      }

      Alert.alert("Registration Failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.background}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Text style={[styles.logo, { color: colors.text }]}>
              Study<Text style={{ color: colors.primary }}>Pulse.</Text>
            </Text>

            <Text style={[styles.tagline, { color: colors.muted }]}>
              Your Academic Companion
            </Text>
          </View>

          {/* Welcome */}
          <View style={styles.welcome}>
            <Text style={[styles.title, { color: colors.text }]}>
              Create Account
            </Text>

            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Sign up and start your learning journey.
            </Text>
          </View>

          {/* Full Name */}
          <Text style={[styles.label, { color: colors.secondary }]}>
            Full Name
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Enter your full name"
            placeholderTextColor={colors.muted}
            value={name}
            onChangeText={setName}
          />

          {/* Email */}
          <Text style={[styles.label, { color: colors.secondary }]}>
            Email Address
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Enter your email"
            placeholderTextColor={colors.muted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Password */}
          <Text style={[styles.label, { color: colors.secondary }]}>
            Password
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Create a password"
            placeholderTextColor={colors.muted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {/* Confirm Password */}
          <Text style={[styles.label, { color: colors.secondary }]}>
            Confirm Password
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Confirm your password"
            placeholderTextColor={colors.muted}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          {/* Register Button */}
          <Pressable
            style={[
              styles.registerButton,
              loading && { opacity: 0.7 },
            ]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.registerButtonText}>
                Create Account
              </Text>
            )}
          </Pressable>

          {/* Login Link */}
          <View style={styles.loginContainer}>
            <Text style={[styles.loginText, { color: colors.muted }]}>
              Already have an account?
            </Text>

            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text style={[styles.loginLink, { color: colors.primary }]}>
                  Login
                </Text>
              </Pressable>
            </Link>
          </View>

          {/* Footer */}
          <Text style={[styles.footer, { color: colors.muted }]}>
            Study smart. Achieve more.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 25,
    paddingBottom: 25,
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 30,
  },

  logo: {
    fontSize: 29,
    fontWeight: "800",
  },

  tagline: {
    fontSize: 13,
    marginTop: 5,
  },

  welcome: {
    marginBottom: 25,
  },

  title: {
    fontSize: 27,
    fontWeight: "800",
  },

  subtitle: {
    fontSize: 14,
    marginTop: 7,
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 13,
  },

  input: {
    height: 53,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 14,
  },

  registerButton: {
    height: 55,
    backgroundColor: "#2563EB",
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 28,
    elevation: 3,
  },

  registerButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
    gap: 5,
  },

  loginText: {
    fontSize: 13,
  },

  loginLink: {
    fontWeight: "800",
    fontSize: 13,
  },

  footer: {
    textAlign: "center",
    fontSize: 12,
    marginTop: 30,
  },
});
