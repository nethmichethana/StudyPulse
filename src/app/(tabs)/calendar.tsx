
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import { db } from "@/config/firebase";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

interface Assignment {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  status?: "Pending" | "Completed";
}

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

export default function CalendarScreen() {
  const { user } = useAuth();
  const { isDark } = useTheme();

  const colors = {
    background: isDark ? "#0F172A" : "#F5F7FC",
    surface: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#172554",
    muted: isDark ? "#94A3B8" : "#64748B",
    secondary: isDark ? "#CBD5E1" : "#475569",
    border: isDark ? "#334155" : "#EEF2F7",
    primary: isDark ? "#60A5FA" : "#2563EB",
    softBlue: isDark ? "#263B5B" : "#E8F0FF",
    pending: "#D97706",
    pendingBackground: isDark ? "#49351D" : "#FFF4E5",
    completed: "#16A36A",
    completedBackground: isDark ? "#153D32" : "#E6F8EF",
  };

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setAssignments([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "assignments"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as Assignment[];

        setAssignments(data);
        setLoading(false);
      },
      (error) => {
        console.log("Calendar loading error:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const sortedAssignments = [...assignments].sort(
    (a, b) => a.dueDate.localeCompare(b.dueDate)
  );

  const completedCount = assignments.filter(
    (item) => item.status === "Completed"
  ).length;

  const pendingCount = assignments.length - completedCount;

  const getDateParts = (date: string) => {
    const parts = date.split("-");
    const monthIndex = Number(parts[1]) - 1;

    return {
      day: parts[2] || "--",
      month: MONTHS[monthIndex] || parts[1] || "",
      year: parts[0] || "",
    };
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
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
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

          <View style={[styles.headerIcon, { backgroundColor: colors.softBlue }]}>
            <Ionicons
              name="calendar-outline"
              size={25}
              color={colors.primary}
            />
          </View>
        </View>

        {/* Introduction */}
        <View style={styles.intro}>
          <Text style={[styles.title, { color: colors.text }]}>
            My Calendar
          </Text>

          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Keep track of your assignment deadlines.
          </Text>
        </View>

        {/* Summary */}
        <View style={styles.summaryContainer}>
          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.summaryIcon, { backgroundColor: colors.softBlue }]}
            >
              <Ionicons
                name="calendar-outline"
                size={20}
                color={colors.primary}
              />
            </View>

            <Text style={[styles.summaryNumber, { color: colors.text }]}>
              {assignments.length}
            </Text>

            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Total
            </Text>
          </View>

          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.summaryIcon,
                { backgroundColor: colors.pendingBackground },
              ]}
            >
              <Ionicons name="time-outline" size={20} color={colors.pending} />
            </View>

            <Text style={[styles.summaryNumber, { color: colors.pending }]}>
              {pendingCount}
            </Text>

            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Pending
            </Text>
          </View>

          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.summaryIcon,
                { backgroundColor: colors.completedBackground },
              ]}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color={colors.completed}
              />
            </View>

            <Text style={[styles.summaryNumber, { color: colors.completed }]}>
              {completedCount}
            </Text>

            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Completed
            </Text>
          </View>
        </View>

        {/* Deadline List Heading */}
        <View style={styles.listHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Assignment Deadlines
            </Text>

            <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>
              Your scheduled academic tasks
            </Text>
          </View>

          <View style={[styles.countBadge, { backgroundColor: colors.softBlue }]}>
            <Text style={[styles.countText, { color: colors.primary }]}>
              {assignments.length}
            </Text>
          </View>
        </View>

        {/* Assignments */}
        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={styles.loader}
          />
        ) : sortedAssignments.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.emptyIcon, { backgroundColor: colors.softBlue }]}
            >
              <Ionicons
                name="calendar-clear-outline"
                size={34}
                color={colors.primary}
              />
            </View>

            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No Assignments Yet
            </Text>

            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Your assignment deadlines will appear here once you add tasks.
            </Text>
          </View>
        ) : (
          sortedAssignments.map((item) => {
            const date = getDateParts(item.dueDate);
            const isCompleted = item.status === "Completed";

            return (
              <View
                style={[
                  styles.assignmentCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
                key={item.id}
              >
                <View
                  style={[
                    styles.dateBox,
                    { backgroundColor: colors.softBlue },
                  ]}
                >
                  <Text style={[styles.dateDay, { color: colors.primary }]}>
                    {date.day}
                  </Text>

                  <Text style={[styles.dateMonth, { color: colors.primary }]}>
                    {date.month}
                  </Text>

                  <Text style={[styles.dateYear, { color: colors.muted }]}>
                    {date.year}
                  </Text>
                </View>

                <View style={styles.assignmentInfo}>
                  <Text
                    style={[styles.assignmentTitle, { color: colors.text }]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>

                  <View style={styles.subjectRow}>
                    <Ionicons
                      name="book-outline"
                      size={13}
                      color={colors.muted}
                    />

                    <Text style={[styles.subject, { color: colors.muted }]}>
                      {item.subject}
                    </Text>
                  </View>

                  <View style={styles.dueDateRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={13}
                      color={colors.pending}
                    />

                    <Text style={[styles.dueDate, { color: colors.pending }]}>
                      Due: {item.dueDate}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor: isCompleted
                        ? colors.completedBackground
                        : colors.pendingBackground,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color: isCompleted
                          ? colors.completed
                          : colors.pending,
                      },
                    ]}
                  >
                    {item.status || "Pending"}
                  </Text>
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: 30 }} />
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
    paddingBottom: 20,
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
    marginBottom: 21,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 6,
  },
  summaryContainer: {
    flexDirection: "row",
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 17,
    alignItems: "center",
    borderWidth: 1,
    elevation: 2,
  },
  summaryIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  summaryNumber: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 9,
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 4,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 29,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  sectionSubtitle: {
    fontSize: 10,
    marginTop: 5,
  },
  countBadge: {
    minWidth: 34,
    height: 34,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  countText: {
    fontSize: 13,
    fontWeight: "800",
  },
  loader: {
    marginTop: 35,
  },
  assignmentCard: {
    padding: 14,
    borderRadius: 18,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  dateBox: {
    width: 58,
    minHeight: 75,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 7,
  },
  dateDay: {
    fontSize: 23,
    fontWeight: "800",
  },
  dateMonth: {
    fontSize: 10,
    fontWeight: "700",
    marginTop: 1,
  },
  dateYear: {
    fontSize: 9,
    marginTop: 2,
  },
  assignmentInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 5,
  },
  assignmentTitle: {
    fontSize: 13,
    fontWeight: "800",
  },
  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },
  subject: {
    fontSize: 11,
  },
  dueDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 7,
  },
  dueDate: {
    fontSize: 10,
    fontWeight: "600",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "center",
  },
  statusText: {
    fontSize: 9,
    fontWeight: "800",
  },
  emptyCard: {
    padding: 28,
    borderRadius: 19,
    alignItems: "center",
    borderWidth: 1,
  },
  emptyIcon: {
    width: 62,
    height: 62,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginTop: 14,
  },
  emptyText: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 7,
    lineHeight: 19,
  },
});
