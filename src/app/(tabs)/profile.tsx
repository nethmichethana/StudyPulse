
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

  const colors = {
    background: isDark ? "#0F172A" : "#F5F7FC",
    surface: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#172554",
    muted: isDark ? "#94A3B8" : "#64748B",
    border: isDark ? "#334155" : "#EEF2F7",
    primary: isDark ? "#60A5FA" : "#2563EB",
    softPrimary: isDark ? "#263B5B" : "#E8F0FF",
    softGray: isDark ? "#334155" : "#F1F5F9",
    greenBg: isDark ? "#153D32" : "#E6F8EF",
    greenText: "#16A36A",
    orangeBg: isDark ? "#49351D" : "#FFF4E5",
    orangeText: "#D97706",
    redBg: isDark ? "#3B1D25" : "#FEECEC",
    redBorder: isDark ? "#7F1D1D" : "#FECACA",
    redSoft: isDark ? "#57212A" : "#FEE2E2",
    redText: "#DC2626",
  };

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
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.logo, { color: colors.text }]}>
              Study<Text style={{ color: colors.primary }}>Pulse.</Text>
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.muted }]}>
              YOUR ACADEMIC COMPANION
            </Text>
          </View>

          <View style={[styles.headerIcon, { backgroundColor: colors.softPrimary }]}>
            <Ionicons name="person-outline" size={25} color={colors.primary} />
          </View>
        </View>

        {/* Page Introduction */}
        <View style={styles.intro}>
          <Text style={[styles.heading, { color: colors.text }]}>
            My Profile
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Manage your student account and preferences.
          </Text>
        </View>

        {/* Profile Card */}
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.avatarContainer}>
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: colors.softPrimary,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {initial}
              </Text>
            </View>

            <View
              style={[
                styles.onlineIndicator,
                { borderColor: colors.surface },
              ]}
            />
          </View>

          <Text style={[styles.name, { color: colors.text }]}>
            {studentName}
          </Text>
          <Text style={[styles.email, { color: colors.muted }]}>
            {email}
          </Text>

          <View
            style={[
              styles.studentBadge,
              { backgroundColor: colors.softPrimary },
            ]}
          >
            <Ionicons name="school-outline" size={14} color={colors.primary} />
            <Text style={[styles.studentBadgeText, { color: colors.primary }]}>
              Student Account
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Account Type */}
          <View style={styles.infoRow}>
            <View style={styles.infoLeft}>
              <View
                style={[styles.infoIcon, { backgroundColor: colors.softPrimary }]}
              >
                <Ionicons name="person-outline" size={19} color={colors.primary} />
              </View>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>
                Account Type
              </Text>
            </View>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              Student
            </Text>
          </View>

          {/* Account Status */}
          <View style={styles.infoRow}>
            <View style={styles.infoLeft}>
              <View
                style={[styles.infoIcon, { backgroundColor: colors.greenBg }]}
              >
                <Ionicons
                  name="shield-checkmark-outline"
                  size={19}
                  color={colors.greenText}
                />
              </View>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>
                Account Status
              </Text>
            </View>
            <View style={[styles.activeBadge, { backgroundColor: colors.greenBg }]}>
              <Text style={[styles.activeText, { color: colors.greenText }]}>
                Active
              </Text>
            </View>
          </View>

          {/* Application */}
          <View style={styles.infoRow}>
            <View style={styles.infoLeft}>
              <View
                style={[styles.infoIcon, { backgroundColor: colors.orangeBg }]}
              >
                <Ionicons name="apps-outline" size={19} color={colors.orangeText} />
              </View>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>
                Application
              </Text>
            </View>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              StudyPulse
            </Text>
          </View>
        </View>

        {/* Appearance Settings */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Appearance
        </Text>

        <Pressable
          onPress={toggleTheme}
          style={({ pressed }) => [
            styles.themeCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <View style={styles.themeLeft}>
            <View
              style={[
                styles.themeIcon,
                { backgroundColor: colors.softPrimary },
              ]}
            >
              <Ionicons
                name={isDark ? "moon" : "sunny"}
                size={23}
                color={isDark ? "#FACC15" : colors.primary}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={[styles.themeTitle, { color: colors.text }]}>
                {isDark ? "Dark Mode" : "Light Mode"}
              </Text>
              <Text style={[styles.themeDescription, { color: colors.muted }]}>
                Tap to switch theme
              </Text>
            </View>
          </View>

          <Ionicons
            name="swap-horizontal"
            size={22}
            color={colors.primary}
          />
        </Pressable>

        {/* App Information */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          About Application
        </Text>

        <View
          style={[
            styles.aboutCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.aboutIcon}>
            <Ionicons name="school" size={25} color="#FFFFFF" />
          </View>

          <View style={styles.aboutInfo}>
            <Text style={[styles.aboutTitle, { color: colors.text }]}>
              StudyPulse
            </Text>
            <Text style={[styles.aboutDescription, { color: colors.muted }]}>
              Your smart student academic companion.
            </Text>
          </View>

          <View
            style={[styles.versionBadge, { backgroundColor: colors.softGray }]}
          >
            <Text style={[styles.versionText, { color: colors.muted }]}>
              v1.0.0
            </Text>
          </View>
        </View>

        {/* Logout */}
        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            {
              backgroundColor: colors.redBg,
              borderColor: colors.redBorder,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
          onPress={handleLogout}
        >
          <View
            style={[
              styles.logoutIcon,
              { backgroundColor: colors.redSoft },
            ]}
          >
            <Ionicons
              name="log-out-outline"
              size={21}
              color={colors.redText}
            />
          </View>

          <Text style={[styles.logoutText, { color: colors.redText }]}>
            Logout
          </Text>

          <Ionicons
            name="chevron-forward"
            size={19}
            color={colors.redText}
          />
        </Pressable>

        {/* Footer */}
        <Text style={[styles.footer, { color: colors.muted }]}>
          Made for students, built for success.
        </Text>

        <Text style={[styles.version, { color: colors.muted }]}>
          StudyPulse v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    letterSpacing: -0.8,
  },
  headerSubtitle: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginTop: 4,
  },
  headerIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  intro: {
    marginBottom: 22,
  },
  heading: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 6,
  },
  profileCard: {
    padding: 22,
    borderRadius: 21,
    alignItems: "center",
    borderWidth: 1,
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
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
  },
  avatarText: {
    fontSize: 35,
    fontWeight: "800",
  },
  onlineIndicator: {
    position: "absolute",
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: "#16A36A",
    borderWidth: 3,
    bottom: 2,
    right: 1,
  },
  name: {
    fontSize: 21,
    fontWeight: "800",
    marginTop: 15,
  },
  email: {
    fontSize: 12,
    marginTop: 6,
  },
  studentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    marginTop: 13,
  },
  studentBadgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  divider: {
    height: 1,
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
    fontSize: 12,
    fontWeight: "600",
  },
  infoValue: {
    fontWeight: "800",
    fontSize: 12,
  },
  activeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  activeText: {
    fontWeight: "800",
    fontSize: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginTop: 27,
    marginBottom: 13,
  },
  themeCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  themeLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  themeIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  themeTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  themeDescription: {
    fontSize: 11,
    marginTop: 4,
  },
  aboutCard: {
    borderRadius: 17,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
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
    fontWeight: "800",
  },
  aboutDescription: {
    fontSize: 10,
    marginTop: 4,
  },
  versionBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  versionText: {
    fontSize: 10,
    fontWeight: "700",
  },
  logoutButton: {
    padding: 15,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 23,
    borderWidth: 1,
  },
  logoutIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
  },
  logoutText: {
    flex: 1,
    fontWeight: "800",
    fontSize: 14,
    marginLeft: 12,
  },
  footer: {
    textAlign: "center",
    fontSize: 11,
    marginTop: 26,
  },
  version: {
    textAlign: "center",
    marginTop: 7,
    fontSize: 10,
  },
});
