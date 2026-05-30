import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const resultsContainer = document.getElementById("resultsContainer");

async function loadResults() {
  try {
    const voteSnapshot = await getDocs(collection(db, "votes"));
    
    const slot1Counts = {};
    const slot2Counts = {};

    voteSnapshot.forEach((doc) => {
      const data = doc.data();
      const subject = data.candidate || data.subjectChoice; 
      const slot = data.post || data.slot;

      if (slot === "Elective Slot 1") {
        slot1Counts[subject] = (slot1Counts[subject] || 0) + 1;
      } else if (slot === "Elective Slot 2") {
        slot2Counts[subject] = (slot2Counts[subject] || 0) + 1;
      }
    });

    resultsContainer.innerHTML = "<h2>Election Poll Analytics</h2>";

    resultsContainer.innerHTML += "<h3 style='margin-top:30px; color:#007bff;'>--- Elective Slot 1 (Class Preferences) ---</h3>";
    renderSlotGroup(slot1Counts);

    resultsContainer.innerHTML += "<h3 style='margin-top:30px; color:#007bff;'>--- Elective Slot 2 (Class Preferences) ---</h3>";
    renderSlotGroup(slot2Counts);

  } catch (error) {
    alert("Error loading charts: " + error.message);
  }
}

function renderSlotGroup(countsObj) {
  const sorted = Object.entries(countsObj).sort((a, b) => b[1] - a[1]);
  
  if (sorted.length === 0) {
    resultsContainer.innerHTML += "<p style='text-align:center; color:#888;'>No votes casted in this category yet.</p>";
    return;
  }

  sorted.forEach(([subjectName, votes]) => {
    const div = document.createElement("div");
    div.innerHTML = `
      <div style="border:1px solid #ddd; padding:15px; margin:10px 0; border-radius:8px; background:#fff; display:flex; justify-content:space-between; align-items:center;">
        <span style="font-size:16px; font-weight:bold;">${subjectName}</span>
        <span style="background:#007bff; color:#fff; padding:5px 12px; border-radius:20px; font-weight:bold;">${votes} Votes</span>
      </div>
    `;
    resultsContainer.appendChild(div);
  });
}

loadResults();