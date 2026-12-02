import { db } from "@/config/firebase";
import { useAuth } from "@/context/AuthContext";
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
  const { logout } = useAuth();

  const { user } = useAuth();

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
    .slice(0, 2);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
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
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              Study<Text style={styles.logoBlue}>Pulse.</Text>
            </Text>
            <Text style={styles.subtitle}>Your Academic Companion</Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutText}>Logout</Text>
            </Pressable>

            <View style={styles.profile}>
              <Text style={styles.profileText}>S</Text>
            </View>
          </View>
        </View>

        {/* Welcome */}
        <View style={styles.welcome}>
          <Text style={styles.greeting}>Hello, Student! 👋</Text>
          <Text style={styles.description}>
            Ready to make today productive?
          </Text>
        </View>

        {/* Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.progressTitle}>Your Study Progress</Text>
          <Text style={styles.progressNumber}>{progress}%</Text>
          <View style={styles.progressBackground}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressDescription}>
            Keep going! You're doing great.
          </Text>
        </View>

        {/* Statistics */}
        <Text style={styles.sectionTitle}>Overview</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>📚</Text>
            <Text style={styles.statNumber}>
              {totalTasks.toString().padStart(2, "0")}
            </Text>
            <Text style={styles.statLabel}>Total Tasks</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>⏳</Text>
            <Text style={styles.statNumber}>
              {pendingTasks.toString().padStart(2, "0")}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>✅</Text>
            <Text style={styles.statNumber}>
              {completedTasks.toString().padStart(2, "0")}
            </Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        {/* Upcoming Assignments */}
        {loadingAssignments ? (
          <ActivityIndicator size="large" color="#2563EB" />
        ) : upcomingAssignments.length === 0 ? (
          <Text style={{ textAlign: "center", color: "#64748B", margin: 20 }}>
            No upcoming assignments.
          </Text>
        ) : (
          upcomingAssignments.map((item) => (
            <View style={styles.assignmentCard} key={item.id}>
              <View style={styles.assignmentIcon}>
                <Text style={styles.assignmentEmoji}>📚</Text>
              </View>

              <View style={styles.assignmentInfo}>
                <Text style={styles.assignmentName}>{item.title}</Text>
                <Text style={styles.assignmentSubject}>{item.subject}</Text>
                <Text style={styles.dueDate}>Due: {item.dueDate}</Text>
              </View>

              <View style={styles.priority}>
                <Text style={styles.priorityText}>Pending</Text>
              </View>
            </View>
          ))
        )}

        {/* Bottom space */}
        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Bottom Navigation Preview */}
      <View style={styles.bottomNav}>
        <Text style={styles.activeNav}>⌂{"\n"}Home</Text>
        <Text style={styles.navItem}>▤{"\n"}Tasks</Text>
        <Text style={styles.navItem}>▦{"\n"}Calendar</Text>
        <Text style={styles.navItem}>♙{"\n"}Profile</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 15,
  },
  logo: {
    fontSize: 25,
    fontWeight: "800",
    color: "#172554",
  },
  logoBlue: {
    color: "#2563EB",
  },
  subtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 3,
  },
  profile: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
    alignItems: "center",
  },
  profileText: {
    fontSize: 19,
    fontWeight: "700",
    color: "#2563EB",
  },
  welcome: {
    paddingHorizontal: 22,
    marginTop: 32,
    marginBottom: 22,
  },
  greeting: {
    fontSize: 25,
    fontWeight: "800",
    color: "#172554",
  },
  description: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 7,
  },
  progressCard: {
    backgroundColor: "#2563EB",
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 18,
  },
  progressTitle: {
    color: "#DBEAFE",
    fontSize: 14,
    fontWeight: "600",
  },
  progressNumber: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "800",
    marginTop: 10,
  },
  progressBackground: {
    height: 8,
    backgroundColor: "#93C5FD",
    borderRadius: 10,
    marginTop: 12,
  },
  progressFill: {
    width: "65%",
    height: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
  },
  progressDescription: {
    color: "#DBEAFE",
    fontSize: 12,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#172554",
    marginHorizontal: 22,
    marginTop: 27,
    marginBottom: 15,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 25,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingVertical: 17,
    borderRadius: 15,
    alignItems: "center",
    elevation: 2,
  },
  statIcon: {
    fontSize: 22,
  },
  statNumber: {
    fontSize: 23,
    fontWeight: "800",
    color: "#172554",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginRight: 22,
  },
  viewAll: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 27,
  },
  assignmentCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 14,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
  },
  assignmentIcon: {
    width: 45,
    height: 45,
    backgroundColor: "#EFF6FF",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  assignmentEmoji: {
    fontSize: 22,
  },
  assignmentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  assignmentName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#172554",
  },
  assignmentSubject: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
  dueDate: {
    fontSize: 11,
    color: "#EA580C",
    marginTop: 5,
  },
  priority: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  priorityText: {
    color: "#DC2626",
    fontSize: 10,
    fontWeight: "700",
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#FFFFFF",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  activeNav: {
    color: "#2563EB",
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center",
    lineHeight: 20,
  },
  navItem: {
    color: "#94A3B8",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 20,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logoutButton: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
  },
  logoutText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "700",
  },
});
