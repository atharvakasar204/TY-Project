import { auth, db } from "./firebase-config.js";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";
import { 
  doc, 
  setDoc, 
  getDoc 
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

// ============================================================================
// 🔒 AUTHORIZED PESCoE PRN MASTER CHECKLIST ARRAY
// ============================================================================
const ALLOWED_PRN_LIST = [
  "22021341844011",
  "2221341844013",
  // --- 23021341844001 to 23021341844029 Range Expanded ---
  "23021341844001", "23021341844002", "23021341844003", "23021341844004", "23021341844005",
  "23021341844006", "23021341844007", "23021341844008", "23021341844009", "23021341844010",
  "23021341844011", "23021341844012", "23021341844013", "23021341844014", "23021341844015",
  "23021341844016", "23021341844017", "23021341844018", "23021341844019", "23021341844020",
  "23021341844021", "23021341844022", "23021341844023", "23021341844024", "23021341844025",
  "23021341844026", "23021341844027", "23021341844028", "23021341844029",
  // --- 24021341844501 to 24021341844508 Range Expanded ---
  "24021341844501", "24021341844502", "24021341844503", "24021341844504", "24021341844505",
  "24021341844506", "24021341844507", "24021341844508"
];

// Safe dynamic background engine to compress image files instantly to bypass 1MB limit
const compressToJPEGString = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDimension = 400; 
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", 0.6));
      };
      img.onerror = () => resolve("data:image/jpeg;base64,");
    };
    reader.onerror = () => resolve("data:image/jpeg;base64,");
  });
};

// --------------------------- 1. REGISTER PIPELINE ---------------------------
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    try {
      const fullName = document.getElementById("fullName").value;
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;
      const phone = document.getElementById("phone").value;
      const age = document.getElementById("age").value;
      
      // Fetch input uniformly without spaces
      const uniqueId = document.getElementById("uniqueId").value.trim(); 
      
      const faceImageFile = document.getElementById("faceImage").files[0];
      const collegeIdFile = document.getElementById("collegeIdCard").files[0];

      // STRICT SECURITY CHECK: Evaluate full entries OR exact length (3 or 4) trailing sequences 
      const isPrnAuthorized = ALLOWED_PRN_LIST.some(allowedPrn => {
        // Condition A: Full 14-digit Match
        if (allowedPrn === uniqueId) return true;

        // Condition B: Strict Partial Match (Only allowed if user enters exact last 3 or 4 digits)
        if (uniqueId.length === 3 || uniqueId.length === 4) {
          return allowedPrn.endsWith(uniqueId);
        }

        // Blended or spam long digits (like 4444444444) fail immediately
        return false;
      });

      if (!isPrnAuthorized) {
        alert(`Access Denied: PRN/ID "${uniqueId}" is not authorized. Enter full PRN or exact last 3/4 digits.`);
        return; // Break pipeline transaction flow instantly
      }

      if (!faceImageFile || !collegeIdFile) {
        alert("Please select both files before submission.");
        return;
      }

      console.log("PRN Verified cleanly. Compressing media assets...");
      const base64Face = await compressToJPEGString(faceImageFile);
      const base64IdCard = await compressToJPEGString(collegeIdFile);

      console.log("Registering profile records inside security vault...");
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      console.log("Writing structural sync data payload directly to Firestore...");
      await setDoc(doc(db, "users", user.uid), {
        fullName: fullName,
        email: email,
        phone: phone,
        age: age,
        uniqueId: uniqueId, 
        faceImage: base64Face,
        collegeIdCard: base64IdCard,
        role: "user",
        isVerified: true,
        hasVoted: false
      });

      alert("Registration Successful! Your PRN has been verified against the master checklist.");
      window.location.href = "login.html";

    } catch (error) {
      console.error("Critical Execution Context Failure Logs:", error);
      alert("Registration Error: " + error.message);
    }
  });
}

// --------------------------- 2. LOGIN PIPELINE ---------------------------
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    try {
      const email = document.getElementById("loginEmail").value;
      const password = document.getElementById("loginPassword").value;

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userRef = await getDoc(doc(db, "users", user.uid));
      const userData = userRef.data();

      if (!userData) {
        alert("User account configurations not mapped inside database instances.");
        return;
      }

      if (userData.role === "admin") {
        window.location.href = "admin.html";
      } else {
        if (userData.hasVoted === true) {
          alert("Access Notification: You have already cast your preferences.");
          window.location.href = "result.html";
        } else {
          window.location.href = "verify-face.html";
        }
      }

    } catch (error) {
      alert("Login Error: " + error.message);
    }
  });
}