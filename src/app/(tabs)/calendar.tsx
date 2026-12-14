
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import { db } from "@/config/firebase";
import { useAuth } from "@/context/AuthContext";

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
      where("userId", "==", user.uid),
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
      },
    );

    return unsubscribe;
  }, [user]);

  const sortedAssignments = [...assignments].sort(
    (a, b) => a.dueDate.localeCompare(b.dueDate),
  );

  const completedCount = assignments.filter(
    (item) => item.status === "Completed",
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
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              Study<Text style={styles.logoBlue}>Pulse.</Text>
            </Text>
            <Text style={styles.headerSubtitle}>
              YOUR ACADEMIC COMPANION
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons name="calendar-outline" size={25} color="#2563EB" />
          </View>
        </View>

        {/* Introduction */}
        <View style={styles.intro}>
          <Text style={styles.title}>My Calendar</Text>
          <Text style={styles.subtitle}>
            Keep track of your assignment deadlines.
          </Text>
        </View>

        {/* Summary */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: "#E8F0FF" }]}>
              <Ionicons name="calendar-outline" size={20} color="#2563EB" />
            </View>
            <Text style={styles.summaryNumber}>{assignments.length}</Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: "#FFF4E5" }]}>
              <Ionicons name="time-outline" size={20} color="#D97706" />
            </View>
            <Text style={[styles.summaryNumber, { color: "#D97706" }]}>
              {pendingCount}
            </Text>
            <Text style={styles.summaryLabel}>Pending</Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: "#E6F8EF" }]}>
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color="#16A36A"
              />
            </View>
            <Text style={[styles.summaryNumber, { color: "#16A36A" }]}>
              {completedCount}
            </Text>
            <Text style={styles.summaryLabel}>Completed</Text>
          </View>
        </View>

        {/* Deadline List Heading */}
        <View style={styles.listHeader}>
          <View>
            <Text style={styles.sectionTitle}>Assignment Deadlines</Text>
            <Text style={styles.sectionSubtitle}>
              Your scheduled academic tasks
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>{assignments.length}</Text>
          </View>
        </View>

        {/* Assignments */}
        {loading ? (
          <ActivityIndicator
            size="large"
            color="#2563EB"
            style={styles.loader}
          />
        ) : sortedAssignments.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="calendar-clear-outline"
                size={34}
                color="#2563EB"
              />
            </View>

            <Text style={styles.emptyTitle}>No Assignments Yet</Text>
            <Text style={styles.emptyText}>
              Your assignment deadlines will appear here once you add tasks.
            </Text>
          </View>
        ) : (
          sortedAssignments.map((item) => {
            const date = getDateParts(item.dueDate);
            const isCompleted = item.status === "Completed";

            return (
              <View style={styles.assignmentCard} key={item.id}>
                <View style={styles.dateBox}>
                  <Text style={styles.dateDay}>{date.day}</Text>
                  <Text style={styles.dateMonth}>{date.month}</Text>
                  <Text style={styles.dateYear}>{date.year}</Text>
                </View>

                <View style={styles.assignmentInfo}>
                  <Text style={styles.assignmentTitle} numberOfLines={2}>
                    {item.title}
                  </Text>

                  <View style={styles.subjectRow}>
                    <Ionicons
                      name="book-outline"
                      size={13}
                      color="#94A3B8"
                    />
                    <Text style={styles.subject}>{item.subject}</Text>
                  </View>

                  <View style={styles.dueDateRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={13}
                      color="#D97706"
                    />
                    <Text style={styles.dueDate}>
                      Due: {item.dueDate}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    isCompleted
                      ? styles.completedBadge
                      : styles.pendingBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      isCompleted
                        ? styles.completedText
                        : styles.pendingText,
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
    backgroundColor: "#F5F7FC",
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
    marginBottom: 21,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#172554",
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 6,
  },
  summaryContainer: {
    flexDirection: "row",
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingVertical: 15,
    borderRadius: 17,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EEF2F7",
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
    color: "#172554",
    marginTop: 9,
  },
  summaryLabel: {
    fontSize: 10,
    color: "#64748B",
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
    color: "#172554",
  },
  sectionSubtitle: {
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 5,
  },
  countBadge: {
    minWidth: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "#E8F0FF",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  countText: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "800",
  },
  loader: {
    marginTop: 35,
  },
  assignmentCard: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 18,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EEF2F7",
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
    backgroundColor: "#E8F0FF",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 7,
  },
  dateDay: {
    fontSize: 23,
    fontWeight: "800",
    color: "#2563EB",
  },
  dateMonth: {
    fontSize: 10,
    fontWeight: "700",
    color: "#2563EB",
    marginTop: 1,
  },
  dateYear: {
    fontSize: 9,
    color: "#64748B",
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
    color: "#172554",
  },
  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },
  subject: {
    fontSize: 11,
    color: "#64748B",
  },
  dueDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 7,
  },
  dueDate: {
    fontSize: 10,
    color: "#D97706",
    fontWeight: "600",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "center",
  },
  pendingBadge: {
    backgroundColor: "#FFF4E5",
  },
  completedBadge: {
    backgroundColor: "#E6F8EF",
  },
  statusText: {
    fontSize: 9,
    fontWeight: "800",
  },
  pendingText: {
    color: "#D97706",
  },
  completedText: {
    color: "#16A36A",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    padding: 28,
    borderRadius: 19,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  emptyIcon: {
    width: 62,
    height: 62,
    borderRadius: 19,
    backgroundColor: "#E8F0FF",
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#172554",
    marginTop: 14,
  },
  emptyText: {
    fontSize: 12,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 7,
    lineHeight: 19,
  },
});
  