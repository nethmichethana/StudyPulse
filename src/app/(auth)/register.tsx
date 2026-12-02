import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RegisterScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Join StudyPulse and start your learning journey.
        </Text>

        <Link href="/(auth)/login" style={styles.link}>
          Already have an account? Login
        </Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 25,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#172554",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 10,
    marginBottom: 25,
  },
  link: {
    color: "#2563EB",
    fontWeight: "700",
  },
});
