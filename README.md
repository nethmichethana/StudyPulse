# StudyPulse – Smart Student Academic Companion

StudyPulse is a cross-platform mobile application designed to help students manage their academic activities, track assignment deadlines, and monitor their study progress.

The application provides a simple and user-friendly interface where students can organize assignments and manage their academic tasks efficiently.

## Features

- **User Authentication** – Register, Login, and Logout using Firebase Authentication.
- **Dashboard** – View total assignments, pending tasks, completed tasks, and study progress.
- **Assignment Management** – Create, view, update, and delete assignments.
- **Task Status Management** – Track assignments as Pending or Completed.
- **Calendar** – View assignment deadlines in chronological order.
- **Profile Management** – View student account information.
- **Real-time Data** – Retrieve assignment updates from Cloud Firestore.
- **Data Persistence** – Keep student data stored in Firebase Firestore.
- **Bottom Tab Navigation** – Navigate between Dashboard, Tasks, Calendar, and Profile.

## Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo SDK 58 | Cross-platform development |
| TypeScript | Type-safe development |
| Expo Router | Application navigation |
| Firebase Authentication | User authentication |
| Cloud Firestore | Cloud database |
| React Context API | Global authentication state |
| AsyncStorage | Authentication session persistence |
| Ionicons | Application icons |

## Application Screens

1. Login Screen
2. Registration Screen
3. Dashboard Screen
4. Tasks Screen
5. Calendar Screen
6. Profile Screen

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Visual Studio Code
- Expo Go (for testing on an Android device)

### 1. Clone the Repository

```bash
git clone https://github.com/nethmichethana/StudyPulse.git
```

### 2. Navigate to the Project Folder

```bash
cd StudyPulse
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Firebase

Create a Firebase project using the [Firebase Console](https://console.firebase.google.com/).

Enable the following services:

- Firebase Authentication – Email/Password
- Cloud Firestore

Register a Firebase Web App and obtain its configuration.

Add your own Firebase configuration to:

- `src/config/firebase.ts`
- `src/config/firebase.web.ts`

Do not publish private service-account credentials or other sensitive configuration files.

Configure Firestore security rules to ensure that authenticated users can access only their own assignment documents.

### 5. Start the Application

```bash
npx expo start
```

Scan the QR code using Expo Go to run the application on your Android device.

## Android APK

The final Android APK build is available through Expo EAS:

[Download / View StudyPulse Android Build](https://expo.dev/accounts/chethi_ekanayaka/projects/StudyPulse/builds/43148827-40b4-4823-82c0-531b13ce466b)

## Project Structure

```text
StudyPulse/
│
├── assets/
├── scripts/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (tabs)/
│   │   │   ├── index.tsx
│   │   │   ├── explore.tsx
│   │   │   ├── calendar.tsx
│   │   │   └── profile.tsx
│   │   └── _layout.tsx
│   │
│   ├── components/
│   ├── config/
│   │   ├── firebase.ts
│   │   └── firebase.web.ts
│   └── context/
│       └── AuthContext.tsx
│
├── app.json
├── eas.json
├── package.json
└── README.md
```

## Testing

The application was tested on an Android device.

The following functionalities were tested:

- User registration and login
- Dashboard data display
- Assignment creation
- Assignment editing
- Assignment deletion
- Assignment status updates
- Calendar deadline display
- Profile information display
- Logout and login
- Data persistence after reopening the application

## Developer

**Project Name:** StudyPulse

**Repository:** https://github.com/nethmichethana/StudyPulse

**Version:** 1.0.0

---

Developed as a cross-platform mobile application project for the Advanced Mobile Development (AMD) module.
