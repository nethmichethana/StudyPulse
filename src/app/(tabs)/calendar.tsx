
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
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
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      })) as Assignment[];

      setAssignments(data);
      setLoading(false);
    }, (error) => {
      console.log("Calendar loading error:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const sortedAssignments = [...assignments].sort(
    (a, b) => a.dueDate.localeCompare(b.dueDate)
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>My Calendar 📅</Text>
        <Text style={styles.subtitle}>Track your assignment deadlines</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#2563EB" />
        ) : sortedAssignments.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyTitle}>No Assignments Yet</Text>
            <Text style={styles.emptyText}>
              Your assignment deadlines will appear here.
            </Text>
          </View>
        ) : (
          sortedAssignments.map((item) => (
            <View style={styles.card} key={item.id}>
              <View style={styles.dateBox}>
                <Text style={styles.dateText}>
                  {item.dueDate.split("-")[2] || "--"}
                </Text>
                <Text style={styles.monthText}>
                  {item.dueDate.split("-")[1] || ""}
                </Text>
              </View>

              <View style={styles.info}>
                <Text style={styles.assignmentTitle}>{item.title}</Text>
                <Text style={styles.subject}>{item.subject}</Text>
                <Text style={styles.dueDate}>Due: {item.dueDate}</Text>
              </View>

              <Text style={[
                styles.status,
                item.status === "Completed" ? styles.completed : styles.pending
              ]}>
                {item.status || "Pending"}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#172554",
  },
  subtitle: {
    color: "#64748B",
    marginTop: 6,
    marginBottom: 25,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 15,
    marginBottom: 13,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
  },
  dateBox: {
    width: 52,
    height: 58,
    borderRadius: 11,
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
    alignItems: "center",
  },
  dateText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#2563EB",
  },
  monthText: {
    fontSize: 11,
    color: "#2563EB",
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  assignmentTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#172554",
  },
  subject: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
  dueDate: {
    fontSize: 11,
    color: "#EA580C",
    marginTop: 5,
  },
  status: {
    fontSize: 10,
    fontWeight: "700",
    overflow: "hidden",
    borderRadius: 7,
    padding: 6,
  },
  completed: {
    color: "#15803D",
    backgroundColor: "#DCFCE7",
  },
  pending: {
    color: "#C2410C",
    backgroundColor: "#FFEDD5",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    padding: 30,
    borderRadius: 15,
    alignItems: "center",
  },
  emptyIcon: {
    fontSize: 35,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#172554",
    marginTop: 12,
  },
  emptyText: {
    color: "#64748B",
    textAlign: "center",
    marginTop: 7,
  },
});
