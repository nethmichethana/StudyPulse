
import { db } from "@/config/firebase";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { collection, onSnapshot, query, where } from "firebase/firestore";
import { SafeAreaView } from "react-native-safe-area-context";

interface Assignment {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  description?: string;
  userId: string;
  status?: "Pending" | "Completed";
}

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const { isDark } = useTheme();

  const colors = {
    background: isDark ? "#0F172A" : "#F5F7FC",
    surface: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#172554",
    muted: isDark ? "#94A3B8" : "#64748B",
    secondary: isDark ? "#64748B" : "#94A3B8",
    border: isDark ? "#334155" : "#EEF2F7",
    primary: isDark ? "#60A5FA" : "#2563EB",
    softPrimary: isDark ? "#263B5B" : "#E8F0FF",
    softOrange: isDark ? "#49351D" : "#FFF4E5",
    orange: "#EA8A16",
    orangeText: isDark ? "#FBBF24" : "#D97706",
    softGreen: isDark ? "#153D32" : "#E6F8EF",
    green: "#16A36A",
    progressCard: isDark ? "#172554" : "#1E40AF",
    progressTrack: isDark ? "#475569" : "#FFFFFF35",
    danger: "#DC2626",
    dangerBg: isDark ? "#3B1D25" : "#FEECEC",
    dangerBorder: isDark ? "#7F1D1D" : "#FECACA",
  };

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(true);

  useEffect(() => {
    if (!user) {
      setAssignments([]);
      setLoadingAssignments(false);
      return;
    }

    const assignmentsQuery = query(
      collection(db, "assignments"),
      where("userId", "==", user.uid),
    );

    const unsubscribe = onSnapshot(
      assignmentsQuery,
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as Assignment[];

        setAssignments(data);
        setLoadingAssignments(false);
      },
      (error) => {
        console.log("Dashboard loading error:", error);
        setLoadingAssignments(false);
        Alert.alert("Error", "Could not load dashboard data.");
      },
    );

    return unsubscribe;
  }, [user]);

  const totalTasks = assignments.length;

  const completedTasks = assignments.filter(
    (item) => item.status === "Completed",
  ).length;

  const pendingTasks = assignments.filter(
    (item) => item.status !== "Completed",
  ).length;

  const progress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const upcomingAssignments = assignments
    .filter((item) => item.status !== "Completed")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);

  const studentName = user?.displayName || "Student";
  const initial = studentName.charAt(0).toUpperCase();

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

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.logo, { color: colors.text }]}>
              Study<Text style={{ color: colors.primary }}>Pulse.</Text>
            </Text>
            <Text style={[styles.subtitle, { color: colors.secondary }]}>
              YOUR ACADEMIC COMPANION
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              style={[
                styles.logoutButton,
                {
                  backgroundColor: colors.dangerBg,
                  borderColor: colors.dangerBorder,
                },
              ]}
              onPress={handleLogout}
            >
              <Ionicons
                name="log-out-outline"
                size={19}
                color={colors.danger}
              />
            </Pressable>

            <View
              style={[
                styles.avatar,
                { backgroundColor: colors.softPrimary },
              ]}
            >
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {initial}
              </Text>
            </View>
          </View>
        </View>

        {/* Welcome */}
        <View style={styles.welcome}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: colors.text }]}>
              Hello, {studentName} 👋
            </Text>
            <Text style={[styles.welcomeDescription, { color: colors.muted }]}>
              Ready to make today productive?
            </Text>
          </View>

          <View
            style={[
              styles.welcomeIcon,
              { backgroundColor: colors.softPrimary },
            ]}
          >
            <Ionicons
              name="school-outline"
              size={28}
              color={colors.primary}
            />
          </View>
        </View>

        {/* Progress Card */}
        <View
          style={[
            styles.progressCard,
            { backgroundColor: colors.progressCard },
          ]}
        >
          <View style={styles.progressTop}>
            <View>
              <Text style={styles.progressLabel}>YOUR STUDY PROGRESS</Text>
              <Text style={styles.progressTitle}>Keep it up!</Text>
            </View>

            <View style={styles.progressIcon}>
              <Ionicons name="trending-up" size={24} color="#FFFFFF" />
            </View>
          </View>

          <View style={styles.progressNumbers}>
            <Text style={styles.progressNumber}>{progress}%</Text>
            <Text style={styles.progressCaption}>Completed</Text>
          </View>

          <View
            style={[
              styles.progressBackground,
              { backgroundColor: colors.progressTrack },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%` },
              ]}
            />
          </View>

          <Text style={styles.progressDescription}>
            {completedTasks} of {totalTasks} assignments completed
          </Text>
        </View>

        {/* Overview */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Overview
            </Text>
            <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>
              Your academic summary
            </Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          {/* Total Tasks */}
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.statIconBox,
                { backgroundColor: colors.softPrimary },
              ]}
            >
              <Ionicons name="book-outline" size={21} color={colors.primary} />
            </View>

            <Text style={[styles.statNumber, { color: colors.text }]}>
              {totalTasks.toString().padStart(2, "0")}
            </Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>
              Total Tasks
            </Text>
          </View>

          {/* Pending */}
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.statIconBox,
                { backgroundColor: colors.softOrange },
              ]}
            >
              <Ionicons name="time-outline" size={21} color={colors.orange} />
            </View>

            <Text style={[styles.statNumber, { color: colors.text }]}>
              {pendingTasks.toString().padStart(2, "0")}
            </Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>
              Pending
            </Text>
          </View>

          {/* Completed */}
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.statIconBox,
                { backgroundColor: colors.softGreen },
              ]}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={21}
                color={colors.green}
              />
            </View>

            <Text style={[styles.statNumber, { color: colors.text }]}>
              {completedTasks.toString().padStart(2, "0")}
            </Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>
              Completed
            </Text>
          </View>
        </View>

        {/* Upcoming Assignments */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Upcoming Tasks
            </Text>
            <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>
              Stay on top of your deadlines
            </Text>
          </View>

          <View
            style={[
              styles.taskCount,
              { backgroundColor: colors.softPrimary },
            ]}
          >
            <Text style={[styles.taskCountText, { color: colors.primary }]}>
              {upcomingAssignments.length}
            </Text>
          </View>
        </View>

        {loadingAssignments ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 25 }}
          />
        ) : upcomingAssignments.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: colors.softPrimary },
              ]}
            >
              <Ionicons
                name="calendar-clear-outline"
                size={30}
                color={colors.primary}
              />
            </View>

            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              All caught up!
            </Text>
            <Text style={[styles.emptyDescription, { color: colors.muted }]}>
              You don't have any pending assignments right now.
            </Text>
          </View>
        ) : (
          upcomingAssignments.map((item) => (
            <View
              style={[
                styles.assignmentCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
              key={item.id}
            >
              <View
                style={[
                  styles.assignmentIcon,
                  { backgroundColor: colors.softPrimary },
                ]}
              >
                <Ionicons
                  name="document-text-outline"
                  size={23}
                  color={colors.primary}
                />
              </View>

              <View style={styles.assignmentInfo}>
                <Text
                  style={[styles.assignmentName, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>

                <Text
                  style={[styles.assignmentSubject, { color: colors.muted }]}
                >
                  {item.subject}
                </Text>

                <View style={styles.dueDateRow}>
                  <Ionicons
                    name="calendar-outline"
                    size={13}
                    color={colors.orange}
                  />
                  <Text style={[styles.dueDate, { color: colors.orangeText }]}>
                    Due: {item.dueDate}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.pendingBadge,
                  { backgroundColor: colors.softOrange },
                ]}
              >
                <Text style={[styles.pendingText, { color: colors.orangeText }]}>
                  Pending
                </Text>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 25 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 15,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 15,
  },
  logo: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.3,
    marginTop: 4,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  logoutButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "800",
  },
  welcome: {
    marginHorizontal: 20,
    marginTop: 18,
    marginBottom: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: {
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  welcomeDescription: {
    fontSize: 13,
    marginTop: 7,
  },
  welcomeIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  progressCard: {
    marginHorizontal: 20,
    padding: 21,
    borderRadius: 22,
    elevation: 5,
    shadowColor: "#1E40AF",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
  },
  progressTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressLabel: {
    color: "#BFDBFE",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  progressTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 6,
  },
  progressIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#FFFFFF25",
    justifyContent: "center",
    alignItems: "center",
  },
  progressNumbers: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 9,
    marginTop: 17,
  },
  progressNumber: {
    color: "#FFFFFF",
    fontSize: 35,
    fontWeight: "800",
  },
  progressCaption: {
    color: "#BFDBFE",
    fontSize: 13,
  },
  progressBackground: {
    height: 9,
    borderRadius: 10,
    marginTop: 12,
    overflow: "hidden",
  },
  progressFill: {
    height: 9,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
  },
  progressDescription: {
    color: "#DBEAFE",
    fontSize: 11,
    marginTop: 12,
  },
  sectionHeader: {
    marginHorizontal: 22,
    marginTop: 27,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
  },
  sectionSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 18,
    alignItems: "center",
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
  },
  statIconBox: {
    width: 39,
    height: 39,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 10,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 4,
  },
  taskCount: {
    width: 29,
    height: 29,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  taskCountText: {
    fontSize: 12,
    fontWeight: "800",
  },
  assignmentCard: {
    marginHorizontal: 20,
    marginBottom: 11,
    padding: 14,
    borderRadius: 17,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  assignmentIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  assignmentInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 6,
  },
  assignmentName: {
    fontSize: 13,
    fontWeight: "800",
  },
  assignmentSubject: {
    fontSize: 11,
    marginTop: 4,
  },
  dueDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },
  dueDate: {
    fontSize: 10,
    fontWeight: "600",
  },
  pendingBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  pendingText: {
    fontSize: 9,
    fontWeight: "800",
  },
  emptyCard: {
    marginHorizontal: 20,
    padding: 25,
    borderRadius: 18,
    alignItems: "center",
    borderWidth: 1,
  },
  emptyIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 13,
  },
  emptyDescription: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },
});
