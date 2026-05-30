import { db } from "./firebase-config.js";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const usersContainer = document.getElementById("usersContainer");
const candidateContainer = document.getElementById("candidateContainer");
const totalVotesEl = document.getElementById("totalVotes");
const totalUsersEl = document.getElementById("totalUsers");
const verifiedUsersEl = document.getElementById("verifiedUsers");

async function loadAdminData() {
  try {
    const usersSnapshot = await getDocs(collection(db, "users"));
    usersContainer.innerHTML = "";
    let totalUsersCount = 0;
    let verifiedUsersCount = 0;

    usersSnapshot.forEach((userDoc) => {
      totalUsersCount++;
      const data = userDoc.data();
      const userId = userDoc.id;

      if (data.isVerified === true || data.isVerified === "true") verifiedUsersCount++;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${data.email || 'N/A'}</td>
        <td>${data.fullName || 'N/A'}</td>
        <td>${data.isVerified ? '<span style="color: green; font-weight: bold;">Verified</span>' : '<span style="color: orange; font-weight: bold;">Pending</span>'}</td>
        <td>${data.hasVoted ? 'Voted' : 'Not Voted'}</td>
        <td>${!data.isVerified ? `<button class="btn verify" onclick="verifyUser('${userId}')">Verify</button>` : '<span class="status-done">Done</span>'}</td>
        <td><button class="btn delete" onclick="deleteUser('${userId}', '${data.fullName || ''}')">Delete</button></td>
      `;
      usersContainer.appendChild(tr);
    });

    totalUsersEl.textContent = totalUsersCount;
    verifiedUsersEl.textContent = verifiedUsersCount;

    const candidateSnapshot = await getDocs(collection(db, "candidates"));
    candidateContainer.innerHTML = "";

    candidateSnapshot.forEach((candidateDoc) => {
      const data = candidateDoc.data();
      const candidateId = candidateDoc.id;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><img src="${data.photo || 'https://via.placeholder.com/100'}" width="70" height="70" alt="Subject Photo"></td>
        <td><strong>${data.candidateName || 'N/A'}</strong></td>
        <td>${data.partyName || 'N/A'}</td>
        <td>${data.manifesto || 'No description.'}</td>
        <td>${data.approved ? '<span style="color: green; font-weight: bold;">Approved</span>' : '<span style="color: orange; font-weight: bold;">Pending</span>'}</td>
        <td>${!data.approved ? `<button class="btn approve" onclick="approveCandidate('${candidateId}')">Approve</button>` : '<span class="status-done">Done</span>'}</td>
        <td><button class="btn delete" onclick="deleteCandidate('${candidateId}', '${data.candidateName || ''}')">Delete</button></td>
      `;
      candidateContainer.appendChild(tr);
    });

    const voteSnapshot = await getDocs(collection(db, "votes"));
    totalVotesEl.textContent = Math.floor(voteSnapshot.size / 2); // Each user creates 2 vote logs (Slot 1 and Slot 2)

  } catch (error) {
    alert("Error loading data: " + error.message);
  }
}

window.approveCandidate = async function(id) {
  try {
    await updateDoc(doc(db, "candidates", id), { approved: true });
    alert("Subject Option approved!");
    loadAdminData();
  } catch (error) { alert(error.message); }
};

window.deleteCandidate = async function(id, name) {
  if (!confirm(`Delete option "${name}"?`)) return;
  try {
    await deleteDoc(doc(db, "candidates", id));
    loadAdminData();
  } catch (error) { alert(error.message); }
};

window.verifyUser = async function(id) {
  try {
    await updateDoc(doc(db, "users", id), { isVerified: true });
    loadAdminData();
  } catch (error) { alert(error.message); }
};

window.deleteUser = async function(id, name) {
  if (!confirm(`Delete user "${name}"?`)) return;
  try {
    await deleteDoc(doc(db, "users", id));
    loadAdminData();
  } catch (error) { alert(error.message); }
};

loadAdminData();