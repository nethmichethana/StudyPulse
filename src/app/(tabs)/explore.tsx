import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "@/config/firebase";
import { useAuth } from "@/context/AuthContext";

interface Assignment {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  description: string;
  userId: string;
  status: "Pending" | "Completed";
}

export default function AssignmentScreen() {
  const { user } = useAuth();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<"Pending" | "Completed">("Pending");

  // Load assignments belonging to the logged-in user
  useEffect(() => {
    if (!user) {
      setAssignments([]);
      setLoading(false);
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
        setLoading(false);
      },
      (error) => {
        console.log("Assignment loading error:", error);
        Alert.alert("Error", "Could not load assignments.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user]);

  // Clear form
  const clearForm = () => {
    setTitle("");
    setSubject("");
    setDueDate("");
    setDescription("");
    setEditingId(null);
    setStatus("Pending");
  };

  // Create or update assignment
  const handleSave = async () => {
    if (!user) {
      Alert.alert("Error", "Please login first.");
      return;
    }

    if (!title.trim() || !subject.trim() || !dueDate.trim()) {
      Alert.alert(
        "Missing Details",
        "Please enter the title, subject and due date.",
      );
      return;
    }

    try {
      setSaving(true);

      const assignmentData = {
        title: title.trim(),
        subject: subject.trim(),
        dueDate: dueDate.trim(),
        description: description.trim(),
        userId: user.uid,
        status: status,
      };

      if (editingId) {
        await updateDoc(doc(db, "assignments", editingId), {
          ...assignmentData,
          updatedAt: serverTimestamp(),
        });

        Alert.alert("Success", "Assignment updated successfully!");
      } else {
        await addDoc(collection(db, "assignments"), {
          ...assignmentData,
          createdAt: serverTimestamp(),
        });

        Alert.alert("Success", "Assignment added successfully!");
      }

      clearForm();
    } catch (error) {
      console.log("Save error:", error);
      Alert.alert("Error", "Could not save assignment. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Select assignment for editing
  const handleEdit = (assignment: Assignment) => {
    setTitle(assignment.title);
    setSubject(assignment.subject);
    setDueDate(assignment.dueDate);
    setDescription(assignment.description || "");
    setEditingId(assignment.id);
    setStatus(assignment.status || "Pending");
  };

  // Change assignment status
  const handleToggleStatus = async (item: Assignment) => {
  const newStatus =
    item.status === 'Completed' ? 'Pending' : 'Completed';

  try {
    await updateDoc(doc(db, 'assignments', item.id), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.log('Status update error:', error);
    Alert.alert('Error', 'Could not update assignment status.');
  }
};

  // Delete assignment
  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete Assignment",
      "Are you sure you want to delete this assignment?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "assignments", id));
              Alert.alert("Success", "Assignment deleted successfully!");
            } catch (error) {
              console.log("Delete error:", error);
              Alert.alert("Error", "Could not delete assignment.");
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.logo}>
            Study<Text style={styles.logoBlue}>Pulse.</Text>
          </Text>
          <Text style={styles.subtitle}>Manage your academic tasks</Text>
        </View>

        {/* Assignment Form */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>
            {editingId ? "Edit Assignment" : "Add New Assignment"}
          </Text>

          <Text style={styles.label}>Assignment Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter assignment title"
            placeholderTextColor="#94A3B8"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Subject *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter subject name"
            placeholderTextColor="#94A3B8"
            value={subject}
            onChangeText={setSubject}
          />

          <Text style={styles.label}>Due Date *</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD (e.g. 2026-12-20)"
            placeholderTextColor="#94A3B8"
            value={dueDate}
            onChangeText={setDueDate}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.descriptionInput]}
            placeholder="Enter assignment details"
            placeholderTextColor="#94A3B8"
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />

          <Text style={styles.label}>Assignment Status</Text>

          <View style={{ flexDirection: "row", gap: 10, marginBottom: 15 }}>
            <Pressable
              onPress={() => setStatus("Pending")}
              style={{
                flex: 1,
                padding: 12,
                borderRadius: 10,
                backgroundColor: status === "Pending" ? "#2563EB" : "#E2E8F0",
                alignItems: "center",
              }}
            >
              <Text
                style={{ color: status === "Pending" ? "#FFFFFF" : "#334155" }}
              >
                Pending
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setStatus("Completed")}
              style={{
                flex: 1,
                padding: 12,
                borderRadius: 10,
                backgroundColor: status === "Completed" ? "#16A34A" : "#E2E8F0",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: status === "Completed" ? "#FFFFFF" : "#334155",
                }}
              >
                Completed
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={[styles.saveButton, saving && styles.disabledButton]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>
                {editingId ? "Update Assignment" : "+ Add Assignment"}
              </Text>
            )}
          </Pressable>

          {editingId && (
            <Pressable style={styles.cancelButton} onPress={clearForm}>
              <Text style={styles.cancelText}>Cancel Editing</Text>
            </Pressable>
          )}
        </View>

        {/* Assignment List */}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>My Assignments</Text>
          <Text style={styles.count}>{assignments.length} Total</Text>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#2563EB"
            style={styles.loader}
          />
        ) : assignments.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyTitle}>No Assignments Yet</Text>
            <Text style={styles.emptyText}>
              Add your first assignment using the form above.
            </Text>
          </View>
        ) : (
          assignments.map((item) => (
            <View style={styles.assignmentCard} key={item.id}>
              <View style={styles.assignmentInfo}>
                <Text style={styles.assignmentTitle}>{item.title}</Text>
                <Text style={styles.subject}>{item.subject}</Text>
                <Text style={styles.dueDate}>Due: {item.dueDate}</Text>

                {!!item.description && (
                  <Text style={styles.description}>{item.description}</Text>      
                )}
                <Text
                style={{
                color: item.status === 'Completed' ? '#16A34A' : '#EA580C',
                fontWeight: '700',
                marginTop: 8,
                }}
                >
                Status: {item.status || 'Pending'}
                </Text>
              </View>

              <View style={styles.actions}>

                <Pressable
                style={{
                flex: 1,
                backgroundColor: '#E0F2FE',
                padding: 10,
                borderRadius: 9,
                alignItems: 'center',
                }}
                onPress={() => handleToggleStatus(item)}
                >
              <Text style={{ color: '#0369A1', fontWeight: '700' }}>
                {item.status === 'Completed' ? 'Mark Pending' : 'Mark Completed'}
              </Text>
             </Pressable>

                <Pressable
                  style={styles.editButton}
                  onPress={() => handleEdit(item)}
                >
                  <Text style={styles.editText}>Edit</Text>
                </Pressable>

                <Pressable
                  style={styles.deleteButton}
                  onPress={() => handleDelete(item.id)}
                >
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 30 }} />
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  header: {
    marginBottom: 25,
  },
  logo: {
    fontSize: 26,
    fontWeight: "800",
    color: "#172554",
  },
  logoBlue: {
    color: "#2563EB",
  },
  subtitle: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 5,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#172554",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginTop: 16,
    marginBottom: 7,
  },
  input: {
    height: 48,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#172554",
  },
  descriptionInput: {
    height: 85,
    paddingTop: 12,
  },
  saveButton: {
    height: 50,
    backgroundColor: "#2563EB",
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
  },
  disabledButton: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  cancelButton: {
    alignItems: "center",
    padding: 12,
  },
  cancelText: {
    color: "#64748B",
    fontWeight: "700",
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 28,
    marginBottom: 15,
  },
  count: {
    color: "#2563EB",
    fontSize: 12,
    fontWeight: "700",
  },
  loader: {
    marginTop: 30,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 25,
    alignItems: "center",
  },
  emptyIcon: {
    fontSize: 35,
  },
  emptyTitle: {
    color: "#172554",
    fontSize: 16,
    fontWeight: "800",
    marginTop: 12,
  },
  emptyText: {
    color: "#64748B",
    fontSize: 13,
    textAlign: "center",
    marginTop: 7,
  },
  assignmentCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 15,
    marginBottom: 12,
    elevation: 2,
  },
  assignmentInfo: {
    marginBottom: 15,
  },
  assignmentTitle: {
    color: "#172554",
    fontSize: 16,
    fontWeight: "800",
  },
  subject: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 5,
  },
  dueDate: {
    color: "#EA580C",
    fontSize: 12,
    marginTop: 7,
  },
  description: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 8,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  editButton: {
    flex: 1,
    backgroundColor: "#DBEAFE",
    padding: 10,
    borderRadius: 9,
    alignItems: "center",
  },
  editText: {
    color: "#1D4ED8",
    fontWeight: "700",
  },
  deleteButton: {
    flex: 1,
    backgroundColor: "#FEE2E2",
    padding: 10,
    borderRadius: 9,
    alignItems: "center",
  },
  deleteText: {
    color: "#DC2626",
    fontWeight: "700",
  },
});
