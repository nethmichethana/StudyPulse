import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
          } catch (error) {
            Alert.alert("Error", "Logout failed. Please try again.");
          }
        },
      },
    ]);
  };

  const studentName = user?.displayName || "Student";
  const email = user?.email || "No email available";
  const initial = studentName.charAt(0).toUpperCase();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              Study<Text style={styles.logoBlue}>Pulse.</Text>
            </Text>
            <Text style={styles.headerSubtitle}>YOUR ACADEMIC COMPANION</Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons name="person-outline" size={25} color="#2563EB" />
          </View>
        </View>

        {/* Page Introduction */}
        <View style={styles.intro}>
          <Text style={styles.heading}>My Profile</Text>
          <Text style={styles.subtitle}>
            Manage your student account and preferences.
          </Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>

            <View style={styles.onlineIndicator} />
          </View>

          <Text style={styles.name}>{studentName}</Text>
          <Text style={styles.email}>{email}</Text>

          <View style={styles.studentBadge}>
            <Ionicons name="school-outline" size={14} color="#2563EB" />
            <Text style={styles.studentBadgeText}>Student Account</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoLeft}>
              <View style={[styles.infoIcon, { backgroundColor: "#E8F0FF" }]}>
                <Ionicons name="person-outline" size={19} color="#2563EB" />
              </View>
              <Text style={styles.infoLabel}>Account Type</Text>
            </View>
            <Text style={styles.infoValue}>Student</Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoLeft}>
              <View style={[styles.infoIcon, { backgroundColor: "#E6F8EF" }]}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={19}
                  color="#16A36A"
                />
              </View>
              <Text style={styles.infoLabel}>Account Status</Text>
            </View>
            <View style={styles.activeBadge}>
              <Text style={styles.activeText}>Active</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoLeft}>
              <View style={[styles.infoIcon, { backgroundColor: "#FFF4E5" }]}>
                <Ionicons name="apps-outline" size={19} color="#D97706" />
              </View>
              <Text style={styles.infoLabel}>Application</Text>
            </View>
            <Text style={styles.infoValue}>StudyPulse</Text>
          </View>
        </View>

        {/* Appearance Settings */}
        <Text
          style={[
            styles.sectionTitle,
            { color: isDark ? "#F8FAFC" : "#172554" },
          ]}
        >
          Appearance
        </Text>

        <Pressable
          onPress={toggleTheme}
          style={{
            backgroundColor: isDark ? "#1E293B" : "#FFFFFF",
            padding: 18,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: isDark ? "#334155" : "#EEF2F7",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Ionicons
              name={isDark ? "moon" : "sunny"}
              size={24}
              color={isDark ? "#FACC15" : "#2563EB"}
            />

            <View>
              <Text
                style={{
                  color: isDark ? "#F8FAFC" : "#172554",
                  fontSize: 14,
                  fontWeight: "800",
                }}
              >
                {isDark ? "Dark Mode" : "Light Mode"}
              </Text>

              <Text
                style={{
                  color: isDark ? "#94A3B8" : "#64748B",
                  fontSize: 11,
                  marginTop: 4,
                }}
              >
                Tap to switch theme
              </Text>
            </View>
          </View>

          <Ionicons
            name="swap-horizontal"
            size={22}
            color={isDark ? "#60A5FA" : "#2563EB"}
          />
        </Pressable>

        {/* App Information */}
        <Text style={styles.sectionTitle}>About Application</Text>

        <View style={styles.aboutCard}>
          <View style={styles.aboutIcon}>
            <Ionicons name="school" size={25} color="#FFFFFF" />
          </View>

          <View style={styles.aboutInfo}>
            <Text style={styles.aboutTitle}>StudyPulse</Text>
            <Text style={styles.aboutDescription}>
              Your smart student academic companion.
            </Text>
          </View>

          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>v1.0.0</Text>
          </View>
        </View>

        {/* Logout */}
        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && { opacity: 0.75 },
          ]}
          onPress={handleLogout}
        >
          <View style={styles.logoutIcon}>
            <Ionicons name="log-out-outline" size={21} color="#DC2626" />
          </View>

          <Text style={styles.logoutText}>Logout</Text>

          <Ionicons name="chevron-forward" size={19} color="#DC2626" />
        </Pressable>

        <Text style={styles.footer}>Made for students, built for success.</Text>

        <Text style={styles.version}>StudyPulse v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FC",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 25,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  logo: {
    fontSize: 25,
    fontWeight: "800",
    color: "#172554",
    letterSpacing: -0.8,
  },
  logoBlue: {
    color: "#2563EB",
  },
  headerSubtitle: {
    fontSize: 9,
    color: "#94A3B8",
    fontWeight: "700",
    letterSpacing: 1.2,
    marginTop: 4,
  },
  headerIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: "#E8F0FF",
    justifyContent: "center",
    alignItems: "center",
  },
  intro: {
    marginBottom: 22,
  },
  heading: {
    fontSize: 26,
    fontWeight: "800",
    color: "#172554",
    letterSpacing: -0.6,
  },
  subtitle: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 6,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 21,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EEF2F7",
    elevation: 3,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 7,
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 29,
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#EFF6FF",
  },
  avatarText: {
    fontSize: 35,
    fontWeight: "800",
    color: "#2563EB",
  },
  onlineIndicator: {
    position: "absolute",
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: "#16A36A",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    bottom: 2,
    right: 1,
  },
  name: {
    fontSize: 21,
    fontWeight: "800",
    color: "#172554",
    marginTop: 15,
  },
  email: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 6,
  },
  studentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#E8F0FF",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    marginTop: 13,
  },
  studentBadgeText: {
    color: "#2563EB",
    fontSize: 11,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#EEF2F7",
    width: "100%",
    marginVertical: 21,
  },
  infoRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },
  infoLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
  },
  infoLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
  },
  infoValue: {
    color: "#172554",
    fontWeight: "800",
    fontSize: 12,
  },
  activeBadge: {
    backgroundColor: "#E6F8EF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  activeText: {
    color: "#16A36A",
    fontWeight: "800",
    fontSize: 10,
  },
  sectionTitle: {
    color: "#172554",
    fontSize: 18,
    fontWeight: "800",
    marginTop: 27,
    marginBottom: 13,
  },
  aboutCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EEF2F7",
    elevation: 2,
  },
  aboutIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
  },
  aboutInfo: {
    flex: 1,
    marginLeft: 12,
  },
  aboutTitle: {
    fontSize: 14,
    color: "#172554",
    fontWeight: "800",
  },
  aboutDescription: {
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 4,
  },
  versionBadge: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  versionText: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "700",
  },
  logoutButton: {
    backgroundColor: "#FEECEC",
    padding: 15,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 23,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  logoutIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
  },
  logoutText: {
    flex: 1,
    color: "#DC2626",
    fontWeight: "800",
    fontSize: 14,
    marginLeft: 12,
  },
  footer: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 11,
    marginTop: 26,
  },
  version: {
    textAlign: "center",
    color: "#94A3B8",
    marginTop: 7,
    fontSize: 10,
  },
});
