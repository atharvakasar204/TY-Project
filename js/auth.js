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
        
        // Setting crisp baseline resolution for high-quality database storage matching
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

        // Export data with 0.6 compression quality to drastically minimize byte length
        resolve(canvas.toDataURL("image/jpeg", 0.6));
      };
      img.onerror = () => resolve("data:image/jpeg;base64,"); // fallback string if image crashes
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
      const uniqueId = document.getElementById("uniqueId").value;
      
      const faceImageFile = document.getElementById("faceImage").files[0];
      const collegeIdFile = document.getElementById("collegeIdCard").files[0];

      if (!faceImageFile || !collegeIdFile) {
        alert("Please select both files before submission.");
        return;
      }

      console.log("Compressing assets to safe execution sizing bounds...");
      // Processing images strictly before initialization triggers
      const base64Face = await compressToJPEGString(faceImageFile);
      const base64IdCard = await compressToJPEGString(collegeIdFile);

      console.log("Registering profile records inside security vault...");
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      console.log("Writing structural sync data payload directly to Firestore...");
      // Committing database document transaction immediately after auth generation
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

      alert("Registration Successful!");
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