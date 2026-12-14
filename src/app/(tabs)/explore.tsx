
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
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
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
import { useTheme } from "@/context/ThemeContext";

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
  const { isDark } = useTheme();

  const colors = {
    background: isDark ? "#0F172A" : "#F5F7FC",
    surface: isDark ? "#1E293B" : "#FFFFFF",
    text: isDark ? "#F8FAFC" : "#172554",
    muted: isDark ? "#94A3B8" : "#64748B",
    secondary: isDark ? "#CBD5E1" : "#475569",
    border: isDark ? "#334155" : "#EEF2F7",
    inputBackground: isDark ? "#0F172A" : "#F8FAFC",
    inputBorder: isDark ? "#475569" : "#E2E8F0",
    primary: isDark ? "#60A5FA" : "#2563EB",
    softBlue: isDark ? "#263B5B" : "#E8F0FF",
    pending: "#D97706",
    pendingBackground: isDark ? "#49351D" : "#FFF4E5",
    completed: "#16A36A",
    completedBackground: isDark ? "#153D32" : "#E6F8EF",
    cardDivider: isDark ? "#334155" : "#F1F5F9",
    completeBackground: isDark ? "#16415A" : "#E0F2FE",
    editBackground: isDark ? "#263B5B" : "#DBEAFE",
    deleteBackground: isDark ? "#3B1D25" : "#FEE2E2",
  };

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
      where("userId", "==", user.uid)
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
      }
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
        "Please enter the title, subject and due date."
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
      item.status === "Completed" ? "Pending" : "Completed";

    try {
      await updateDoc(doc(db, "assignments", item.id), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.log("Status update error:", error);
      Alert.alert("Error", "Could not update assignment status.");
    }
  };

  // Delete assignment
  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete Assignment",
      "Are you sure you want to delete this assignment?",
      [
        { text: "Cancel", style: "cancel" },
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
      ]
    );
  };

  const completedCount = assignments.filter(
    (item) => item.status === "Completed"
  ).length;

  const pendingCount = assignments.length - completedCount;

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
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.logo, { color: colors.text }]}>
              Study<Text style={{ color: colors.primary }}>Pulse.</Text>
            </Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              MANAGE YOUR ACADEMIC TASKS
            </Text>
          </View>

          <View style={[styles.headerIcon, { backgroundColor: colors.softBlue }]}>
            <Ionicons name="clipboard-outline" size={25} color={colors.primary} />
          </View>
        </View>

        {/* Page Introduction */}
        <View style={styles.intro}>
          <Text style={[styles.pageTitle, { color: colors.text }]}>
            My Tasks
          </Text>
          <Text style={[styles.pageDescription, { color: colors.muted }]}>
            Organize your assignments and stay productive.
          </Text>
        </View>

        {/* Summary */}
        <View style={styles.summaryContainer}>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.summaryNumber, { color: colors.text }]}>
              {assignments.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Total
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.summaryNumber, { color: colors.pending }]}>
              {pendingCount}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Pending
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.summaryNumber, { color: colors.completed }]}>
              {completedCount}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>
              Completed
            </Text>
          </View>
        </View>

        {/* Assignment Form */}
        <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.formHeading}>
            <View style={[styles.formIcon, { backgroundColor: colors.softBlue }]}>
              <Ionicons
                name={editingId ? "create-outline" : "add"}
                size={23}
                color={colors.primary}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {editingId ? "Edit Assignment" : "New Assignment"}
              </Text>
              <Text style={[styles.formSubtitle, { color: colors.muted }]}>
                {editingId
                  ? "Update your assignment details"
                  : "Add a new task to your study plan"}
              </Text>
            </View>
          </View>

          <Text style={[styles.label, { color: colors.secondary }]}>
            Assignment Title *
          </Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.inputBackground, borderColor: colors.inputBorder }]}>
            <Ionicons name="document-text-outline" size={19} color={colors.muted} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Enter assignment title"
              placeholderTextColor={colors.muted}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <Text style={[styles.label, { color: colors.secondary }]}>
            Subject *
          </Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.inputBackground, borderColor: colors.inputBorder }]}>
            <Ionicons name="book-outline" size={19} color={colors.muted} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Enter subject name"
              placeholderTextColor={colors.muted}
              value={subject}
              onChangeText={setSubject}
            />
          </View>

          <Text style={[styles.label, { color: colors.secondary }]}>
            Due Date *
          </Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.inputBackground, borderColor: colors.inputBorder }]}>
            <Ionicons name="calendar-outline" size={19} color={colors.muted} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="YYYY-MM-DD (e.g. 2026-12-20)"
              placeholderTextColor={colors.muted}
              value={dueDate}
              onChangeText={setDueDate}
            />
          </View>

          <Text style={[styles.label, { color: colors.secondary }]}>
            Description
          </Text>
          <View style={[
            styles.inputContainer,
            styles.descriptionContainer,
            { backgroundColor: colors.inputBackground, borderColor: colors.inputBorder },
          ]}>
            <Ionicons
              name="reader-outline"
              size={19}
              color={colors.muted}
              style={{ marginTop: 3 }}
            />
            <TextInput
              style={[styles.input, styles.descriptionInput, { color: colors.text }]}
              placeholder="Enter assignment details"
              placeholderTextColor={colors.muted}
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          <Text style={[styles.label, { color: colors.secondary }]}>
            Assignment Status
          </Text>

          <View style={styles.statusContainer}>
            <Pressable
              onPress={() => setStatus("Pending")}
              style={[
                styles.statusOption,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.inputBorder,
                },
                status === "Pending" && {
                  backgroundColor: colors.pending,
                  borderColor: colors.pending,
                },
              ]}
            >
              <Ionicons
                name="time-outline"
                size={18}
                color={status === "Pending" ? "#FFFFFF" : colors.pending}
              />
              <Text
                style={[
                  styles.statusOptionText,
                  { color: colors.secondary },
                  status === "Pending" && styles.selectedStatusText,
                ]}
              >
                Pending
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setStatus("Completed")}
              style={[
                styles.statusOption,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.inputBorder,
                },
                status === "Completed" && {
                  backgroundColor: colors.completed,
                  borderColor: colors.completed,
                },
              ]}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={18}
                color={status === "Completed" ? "#FFFFFF" : colors.completed}
              />
              <Text
                style={[
                  styles.statusOptionText,
                  { color: colors.secondary },
                  status === "Completed" && styles.selectedStatusText,
                ]}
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
              <>
                <Ionicons
                  name={editingId ? "save-outline" : "add-circle-outline"}
                  size={20}
                  color="#FFFFFF"
                />
                <Text style={styles.saveButtonText}>
                  {editingId ? "Update Assignment" : "Add Assignment"}
                </Text>
              </>
            )}
          </Pressable>

          {editingId && (
            <Pressable style={styles.cancelButton} onPress={clearForm}>
              <Text style={[styles.cancelText, { color: colors.muted }]}>
                Cancel Editing
              </Text>
            </Pressable>
          )}
        </View>

        {/* Assignment List */}
        <View style={styles.listHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              My Assignments
            </Text>
            <Text style={[styles.listSubtitle, { color: colors.muted }]}>
              Keep track of your academic work
            </Text>
          </View>

          <View style={[styles.countBadge, { backgroundColor: colors.softBlue }]}>
            <Text style={[styles.countText, { color: colors.primary }]}>
              {assignments.length}
            </Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={styles.loader}
          />
        ) : assignments.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.emptyIconBox, { backgroundColor: colors.softBlue }]}>
              <Ionicons
                name="file-tray-outline"
                size={32}
                color={colors.primary}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No Assignments Yet
            </Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Add your first assignment using the form above.
            </Text>
          </View>
        ) : (
          assignments.map((item) => (
            <View
              style={[styles.assignmentCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              key={item.id}
            >
              <View style={styles.assignmentTop}>
                <View style={[styles.assignmentIcon, { backgroundColor: colors.softBlue }]}>
                  <Ionicons
                    name="document-text-outline"
                    size={23}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.assignmentInfo}>
                  <Text style={[styles.assignmentTitle, { color: colors.text }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.subject, { color: colors.muted }]}>
                    {item.subject}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor:
                        item.status === "Completed"
                          ? colors.completedBackground
                          : colors.pendingBackground,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusBadgeText,
                      {
                        color:
                          item.status === "Completed"
                            ? colors.completed
                            : colors.pending,
                      },
                    ]}
                  >
                    {item.status || "Pending"}
                  </Text>
                </View>
              </View>

              <View style={styles.assignmentDetails}>
                <Ionicons
                  name="calendar-outline"
                  size={15}
                  color={colors.pending}
                />
                <Text style={[styles.dueDate, { color: colors.pending }]}>
                  Due: {item.dueDate}
                </Text>
              </View>

              {!!item.description && (
                <Text style={[styles.description, { color: colors.muted }]}>
                  {item.description}
                </Text>
              )}

              <View style={[styles.cardDivider, { backgroundColor: colors.cardDivider }]} />

              <View style={styles.actions}>
                <Pressable
                  style={[styles.completeButton, { backgroundColor: colors.completeBackground }]}
                  onPress={() => handleToggleStatus(item)}
                >
                  <Ionicons
                    name={
                      item.status === "Completed"
                        ? "refresh-outline"
                        : "checkmark-circle-outline"
                    }
                    size={17}
                    color="#0369A1"
                  />
                  <Text style={styles.completeText}>
                    {item.status === "Completed" ? "Reopen" : "Complete"}
                  </Text>
                </Pressable>

                <Pressable
                  style={[styles.editButton, { backgroundColor: colors.editBackground }]}
                  onPress={() => handleEdit(item)}
                >
                  <Ionicons name="create-outline" size={17} color="#1D4ED8" />
                  <Text style={styles.editText}>Edit</Text>
                </Pressable>

                <Pressable
                  style={[styles.deleteButton, { backgroundColor: colors.deleteBackground }]}
                  onPress={() => handleDelete(item.id)}
                >
                  <Ionicons name="trash-outline" size={17} color="#DC2626" />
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
    marginBottom: 24,
  },
  logo: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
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
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  pageDescription: {
    fontSize: 12,
    marginTop: 6,
  },
  summaryContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 22,
  },
  summaryCard: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    elevation: 2,
  },
  summaryNumber: {
    fontSize: 23,
    fontWeight: "800",
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 4,
  },
  formCard: {
    padding: 18,
    borderRadius: 21,
    borderWidth: 1,
    elevation: 3,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 7,
  },
  formHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  formIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  formSubtitle: {
    fontSize: 10,
    marginTop: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 8,
  },
  inputContainer: {
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 13,
    paddingVertical: 0,
  },
  descriptionContainer: {
    alignItems: "flex-start",
    paddingTop: 13,
  },
  descriptionInput: {
    height: 80,
    paddingTop: 0,
    textAlignVertical: "top",
  },
  statusContainer: {
    flexDirection: "row",
    gap: 10,
  },
  statusOption: {
    flex: 1,
    minHeight: 45,
    borderRadius: 11,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  statusOptionText: {
    fontSize: 12,
    fontWeight: "700",
  },
  selectedStatusText: {
    color: "#FFFFFF",
  },
  saveButton: {
    minHeight: 51,
    backgroundColor: "#2563EB",
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 9,
    marginTop: 22,
    elevation: 3,
  },
  disabledButton: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  cancelButton: {
    alignItems: "center",
    padding: 12,
  },
  cancelText: {
    fontWeight: "700",
    fontSize: 12,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 28,
    marginBottom: 15,
  },
  listSubtitle: {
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
    marginTop: 30,
  },
  emptyCard: {
    borderRadius: 18,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
  },
  emptyIconBox: {
    width: 58,
    height: 58,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 13,
  },
  emptyText: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 7,
    lineHeight: 19,
  },
  assignmentCard: {
    padding: 15,
    borderRadius: 18,
    marginBottom: 12,
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  assignmentTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  assignmentIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  assignmentInfo: {
    flex: 1,
  },
  assignmentTitle: {
    fontSize: 13,
    fontWeight: "800",
  },
  subject: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 5,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: "800",
  },
  assignmentDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 14,
  },
  dueDate: {
    fontSize: 11,
    fontWeight: "600",
  },
  description: {
    fontSize: 12,
    marginTop: 10,
    lineHeight: 18,
  },
  cardDivider: {
    height: 1,
    marginVertical: 13,
  },
  actions: {
    flexDirection: "row",
    gap: 7,
  },
  completeButton: {
    flex: 1.4,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 5,
  },
  completeText: {
    color: "#0369A1",
    fontSize: 10,
    fontWeight: "800",
  },
  editButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 4,
  },
  editText: {
    color: "#1D4ED8",
    fontSize: 10,
    fontWeight: "800",
  },
  deleteButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 4,
  },
  deleteText: {
    color: "#DC2626",
    fontSize: 10,
    fontWeight: "800",
  },
});
