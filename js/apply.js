import { auth, db } from "./firebase-config.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const candidateForm = document.getElementById("candidateForm");

candidateForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const user = auth.currentUser;
    if (!user) return alert("Please login");

    const candidateName = document.getElementById("candidateName").value;
    const partyName = document.getElementById("partyName").value;
    const post = document.getElementById("post").value; // Fixed: Capturing drop-down selection reference
    const manifesto = document.getElementById("manifesto").value;
    const photoFile = document.getElementById("candidatePhoto").files[0];

    if (!photoFile) return alert("Please upload photo");

    const reader = new FileReader();
    reader.readAsDataURL(photoFile);
    reader.onload = async () => {
      const base64Photo = reader.result;

      await addDoc(collection(db, "candidates"), {
        userId: user.uid,
        candidateName,
        partyName,
        post, // Fixed: properly mapping targeted database collection slot field
        manifesto,
        photo: base64Photo,
        approved: false
      });

      alert("Application Submitted!");
      window.location.href = "vote.html";
    };
  } catch (error) {
    alert(error.message);
  }
});