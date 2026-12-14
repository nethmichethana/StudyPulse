import { auth } from "@/config/firebase";
import { useAuth } from "@/context/AuthContext";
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
  const router = useRouter();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing Details", "Please enter your email and password.");
      return;
    }

    try {
      setSubmitting(true);
      await login(email, password);
      Alert.alert("Success", "Login successful!");
      router.replace("/(tabs)");
    } catch (error: any) {
      Alert.alert(
        "Login Failed",
        error.message || "Please check your email and password.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert("Email Required", "Please enter your email address first.");
      return;
    }

    try {
      setResetting(true);

      await sendPasswordResetEmail(auth, email.trim());

      Alert.alert(
        "Password Reset Email Sent",
        "Please check your email inbox for the password reset link.",
      );
    } catch (error: any) {
      Alert.alert(
        "Password Reset Failed",
        error.message || "Unable to send password reset email.",
      );
    } finally {
      setResetting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <Text style={styles.logoEmoji}>📚</Text>
            </View>

            <Text style={styles.logo}>
              Study<Text style={styles.logoBlue}>Pulse.</Text>
            </Text>

            <Text style={styles.tagline}>Your Academic Companion</Text>
          </View>

          <View style={styles.welcome}>
            <Text style={styles.title}>Welcome Back!</Text>
            <Text style={styles.subtitle}>
              Login to continue your learning journey.
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#94A3B8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>

            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor="#94A3B8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />

              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={10}
              >
                <Text style={styles.showPassword}>
                  {showPassword ? "Hide" : "Show"}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Forgot Password */}
          <View style={styles.forgotContainer}>
            <Pressable
              onPress={handleForgotPassword}
              disabled={resetting}
              hitSlop={10}
            >
              {resetting ? (
                <ActivityIndicator color="#2563EB" />
              ) : (
                <Text style={styles.forgotText}>Forgot Password?</Text>
              )}
            </Pressable>
          </View>

          <Pressable
            style={styles.loginButton}
            onPress={handleLogin}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.loginButtonText}>Login</Text>
            )}
          </Pressable>

          {/* Register Link */}
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Don't have an account?</Text>

            <Link href="/(auth)/register" asChild>
              <Pressable hitSlop={8}>
                <Text style={styles.registerLink}>Register</Text>
              </Pressable>
            </Link>
          </View>

          <Text style={styles.footer}>Study smart. Achieve more.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 35,
    paddingBottom: 25,
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 45,
  },

  logoIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: "#DBEAFE",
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
    color: "#172554",
  },

  logoBlue: {
    color: "#2563EB",
  },

  tagline: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 5,
  },

  welcome: {
    marginBottom: 30,
  },

  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#172554",
  },

  subtitle: {
    color: "#64748B",
    fontSize: 14,
    marginTop: 8,
  },

  inputGroup: {
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 9,
  },

  input: {
    height: 55,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 14,
    color: "#172554",
  },

  passwordContainer: {
    height: 55,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },

  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: "#172554",
    minWidth: 0,
  },

  showPassword: {
    color: "#2563EB",
    fontWeight: "700",
    fontSize: 12,
  },

  forgotContainer: {
    width: "100%",
    alignItems: "flex-end",
    marginBottom: 25,
  },

  forgotText: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "600",
    flexShrink: 0,
    includeFontPadding: false,
  },

  loginButton: {
    height: 55,
    backgroundColor: "#2563EB",
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "nowrap",
    marginTop: 27,
    gap: 5,
  },

  registerText: {
    color: "#64748B",
    fontSize: 13,
    flexShrink: 1,
    includeFontPadding: false,
  },

  registerLink: {
    color: "#2563EB",
    fontWeight: "800",
    fontSize: 13,
    flexShrink: 0,
    includeFontPadding: false,
  },

  footer: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 45,
  },
});
