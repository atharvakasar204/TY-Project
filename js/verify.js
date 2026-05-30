import { auth, db } from "./firebase-config.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const captureBtn = document.getElementById("captureBtn");
const statusText = document.getElementById("status");

navigator.mediaDevices.getUserMedia({ video: true })
  .then((stream) => { video.srcObject = stream; })
  .catch(() => { alert("Camera access denied"); });

captureBtn.addEventListener("click", async () => {
  try {
    const user = auth.currentUser;
    if (!user) return alert("Please login");

    const userRef = await getDoc(doc(db, "users", user.uid));
    const userData = userRef.data();

    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, 300, 220);

    if (userData.faceImage) {
      statusText.innerHTML = "<span style='color:green;'>Face Verified Successfully</span>";
      setTimeout(() => {
        window.location.href = "vote.html";
      }, 1500);
    } else {
      statusText.innerHTML = "<span style='color:red;'>Face Verification Failed</span>";
    }
  } catch (error) {
    alert(error.message);
  }
});