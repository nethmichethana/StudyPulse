
import { auth } from "@/config/firebase";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Link, useRouter } from "expo-router";
import { sendPasswordResetEmail } from "firebase/auth";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);

  const { login } = useAuth();
  const { isDark } = useTheme();
  const router = useRouter();

  const colors = {
    background: isDark ? "#0F172A" : "#F8FAFC",
    surface: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#172554",
    secondary: isDark ? "#CBD5E1" : "#334155",
    muted: isDark ? "#94A3B8" : "#64748B",
    border: isDark ? "#475569" : "#E2E8F0",
    primary: isDark ? "#60A5FA" : "#2563EB",
    logoBackground: isDark ? "#263B5B" : "#DBEAFE",
  };

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing Details", "Please enter your email and password.");
      return;
    }

    try {
      setSubmitting(true);
      await login(email.trim(), password);
      Alert.alert("Success", "Login successful!");
      router.replace("/(tabs)");
    } catch (error: any) {
      Alert.alert(
        "Login Failed",
        error.message || "Please check your email and password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert(
        "Email Required",
        "Please enter your email address first."
      );
      return;
    }

    try {
      setResetting(true);

      await sendPasswordResetEmail(auth, email.trim());

      Alert.alert(
        "Password Reset Email Sent",
        "Please check your email inbox for the password reset link."
      );
    } catch (error: any) {
      Alert.alert(
        "Password Reset Failed",
        error.message || "Unable to send password reset email."
      );
    } finally {
      setResetting(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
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
            <View
              style={[
                styles.logoIcon,
                { backgroundColor: colors.logoBackground },
              ]}
            >
              <Text allowFontScaling={false} style={styles.logoEmoji}>
                📚
              </Text>
            </View>

            <Text
              allowFontScaling={false}
              style={[styles.logo, { color: colors.text }]}
            >
              Study<Text style={{ color: colors.primary }}>Pulse.</Text>
            </Text>

            <Text
              allowFontScaling={false}
              style={[styles.tagline, { color: colors.muted }]}
            >
              Your Academic Companion
            </Text>
          </View>

          {/* Welcome */}
          <View style={styles.welcome}>
            <Text
              allowFontScaling={false}
              style={[styles.title, { color: colors.text }]}
            >
              Welcome Back!
            </Text>

            <Text
              allowFontScaling={false}
              style={[styles.subtitle, { color: colors.muted }]}
            >
              Login to continue your learning journey.
            </Text>
          </View>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text
              allowFontScaling={false}
              style={[styles.label, { color: colors.secondary }]}
            >
              Email Address
            </Text>

            <TextInput
              allowFontScaling={false}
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
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text
              allowFontScaling={false}
              style={[styles.label, { color: colors.secondary }]}
            >
              Password
            </Text>

            <View
              style={[
                styles.passwordContainer,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <TextInput
                allowFontScaling={false}
                style={[styles.passwordInput, { color: colors.text }]}
                placeholder="Enter your password"
                placeholderTextColor={colors.muted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />

              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={10}
              >
                <Text
                  allowFontScaling={false}
                  style={[styles.showPassword, { color: colors.primary }]}
                >
                  {showPassword ? "Hide" : "Show"}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Forgot Password */}
          <View style={styles.forgotContainer}>
            <Pressable
              style={styles.forgotButton}
              onPress={handleForgotPassword}
              disabled={resetting}
              hitSlop={10}
            >
              {resetting ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <Text
                  allowFontScaling={false}
                  style={[styles.forgotText, { color: colors.primary }]}
                >
                  Forgot Password?
                </Text>
              )}
            </Pressable>
          </View>

          {/* Login Button */}
          <Pressable
            style={styles.loginButton}
            onPress={handleLogin}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text
                allowFontScaling={false}
                style={styles.loginButtonText}
              >
                Login
              </Text>
            )}
          </Pressable>

          {/* Register Link */}
          <View style={styles.registerContainer}>
            <Text
              allowFontScaling={false}
              style={[styles.registerText, { color: colors.muted }]}
            >
              Don't have an account?
            </Text>

            <Link href="/(auth)/register" asChild>
              <Pressable hitSlop={8}>
                <Text
                  allowFontScaling={false}
                  style={[styles.registerLink, { color: colors.primary }]}
                >
                  Register
                </Text>
              </Pressable>
            </Link>
          </View>

          {/* Footer */}
          <Text
            allowFontScaling={false}
            style={[styles.footer, { color: colors.muted }]}
          >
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
    paddingHorizontal: 20,
    paddingTop: 35,
    paddingBottom: 25,
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 45,
    width: "100%",
  },

  logoIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  logoEmoji: {
    fontSize: 32,
  },

  logo: {
    fontSize: 29,
    fontWeight: "800",
  },

  tagline: {
    fontSize: 13,
    marginTop: 5,
    width: "100%",
    textAlign: "center",
    flexShrink: 0,
  },

  welcome: {
    marginBottom: 30,
    width: "100%",
  },

  title: {
    fontSize: 28,
    fontWeight: "800",
  },

  subtitle: {
    fontSize: 14,
    marginTop: 8,
    width: "100%",
    flexShrink: 0,
  },

  inputGroup: {
    marginBottom: 20,
    width: "100%",
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 9,
  },

  input: {
    height: 55,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 14,
    width: "100%",
  },

  passwordContainer: {
    height: 55,
    borderWidth: 1,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    width: "100%",
  },

  passwordInput: {
    flex: 1,
    fontSize: 14,
    minWidth: 0,
  },

  showPassword: {
    fontWeight: "700",
    fontSize: 12,
  },

  forgotContainer: {
    width: "100%",
    alignItems: "flex-end",
    marginBottom: 25,
  },

  forgotButton: {
    minWidth: 125,
    minHeight: 35,
    alignItems: "flex-end",
    justifyContent: "center",
    paddingHorizontal: 2,
  },

  forgotText: {
    fontSize: 13,
    fontWeight: "700",
    flexShrink: 0,
    includeFontPadding: true,
    textAlign: "right",
  },

  loginButton: {
    height: 55,
    backgroundColor: "#2563EB",
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    width: "100%",
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  registerContainer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 27,
    columnGap: 7,
    rowGap: 5,
  },

  registerText: {
    fontSize: 13,
    flexShrink: 0,
    includeFontPadding: true,
    textAlign: "center",
  },

  registerLink: {
    fontWeight: "800",
    fontSize: 13,
    flexShrink: 0,
    includeFontPadding: true,
  },

  footer: {
    width: "100%",
    textAlign: "center",
    fontSize: 12,
    marginTop: 45,
    flexShrink: 0,
  },
});
