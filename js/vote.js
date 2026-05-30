import { auth, db } from "./firebase-config.js";
import { collection, getDocs, doc, getDoc, updateDoc, addDoc } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const category1Container = document.getElementById("category1Container");
const category2Container = document.getElementById("category2Container");
const voteForm = document.getElementById("voteForm");

async function loadBallotOptions() {
  const snapshot = await getDocs(collection(db, "candidates"));
  category1Container.innerHTML = "";
  category2Container.innerHTML = "";

  snapshot.forEach((optionDoc) => {
    const data = optionDoc.data();
    if (data.approved !== true) return;

    const card = `
      <div class="candidate-card">
        <img src="${data.photo || 'https://via.placeholder.com/100'}" style="width:100%; height:180px; object-fit:cover; border-radius:8px;">
        <h2>${data.candidateName}</h2>
        <h4>${data.partyName}</h4>
        <p>${data.manifesto}</p>
        <label style="display:block; margin-top:10px; cursor:pointer;">
          <input type="radio" name="${data.post}" value="${data.candidateName}" required>
          Select this Subject
        </label>
      </div>
    `;

    if (data.post === "Elective Slot 1") {
      category1Container.innerHTML += card;
    } else if (data.post === "Elective Slot 2") {
      category2Container.innerHTML += card;
    }
  });
}

voteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const user = auth.currentUser;
    if (!user) return alert("Please log in first.");

    const userRef = await getDoc(doc(db, "users", user.uid));
    const userData = userRef.data();

    if (userData.hasVoted === true) return alert("You have already cast your preferences!");

    const slot1Selection = document.querySelector('input[name="Elective Slot 1"]:checked');
    const slot2Selection = document.querySelector('input[name="Elective Slot 2"]:checked');

    if (!slot1Selection || !slot2Selection) return alert("Please make a selection for both slots.");

    // Choice for Slot 1
    await addDoc(collection(db, "votes"), {
      userId: user.uid,
      post: "Elective Slot 1", // Matching DB field structure mapping 'post'
      candidate: slot1Selection.value, // Matching DB field structure mapping 'candidate'
      time: new Date()
    });

    // Choice for Slot 2
    await addDoc(collection(db, "votes"), {
      userId: user.uid,
      post: "Elective Slot 2",
      candidate: slot2Selection.value,
      time: new Date()
    });

    await updateDoc(doc(db, "users", user.uid), { hasVoted: true });
    alert("Preferences cast securely!");
    window.location.href = "result.html"; // Fixed: routing path string
  } catch (error) {
    alert("Error saving choices: " + error.message);
  }
});

loadBallotOptions();