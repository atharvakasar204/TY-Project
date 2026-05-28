import { db } from "./firebase-config.js";

import {

  collection,
  getDocs,
  doc,
  updateDoc

} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const usersContainer =
  document.getElementById(
    "usersContainer"
  );

const candidateContainer =
  document.getElementById(
    "candidateContainer"
  );

const totalVotes =
  document.getElementById(
    "totalVotes"
  );

// LOAD ADMIN DATA
async function loadAdminData() {

  try {

    // USERS
    const usersSnapshot =
      await getDocs(
        collection(db, "users")
      );

    usersContainer.innerHTML = "";

    usersSnapshot.forEach((userDoc) => {

      const data =
        userDoc.data();

      const div =
        document.createElement("div");

      div.innerHTML = `

        <div style="
          border:1px solid #ccc;
          padding:15px;
          margin-bottom:20px;
          border-radius:10px;
        ">

          <h3>
            ${data.fullName}
          </h3>

          <p>
            ${data.email}
          </p>

          <p>
            Verified:
            ${data.isVerified}
          </p>

          <p>
            Voted:
            ${data.hasVoted}
          </p>

        </div>

      `;

      usersContainer.appendChild(div);

    });

    // CANDIDATES
    const candidateSnapshot =
      await getDocs(
        collection(db, "candidates")
      );

    candidateContainer.innerHTML = "";

    candidateSnapshot.forEach((candidateDoc) => {

      const data =
        candidateDoc.data();

      const div =
        document.createElement("div");

      div.innerHTML = `

        <div style="
          border:1px solid #ccc;
          padding:15px;
          margin-bottom:20px;
          border-radius:10px;
        ">

          <img
            src="${data.photo}"
            width="100%"
            height="220"
            style="
              object-fit:cover;
              border-radius:10px;
            "
          >

          <h2>
            ${data.candidateName}
          </h2>

          <h4>
            ${data.partyName}
          </h4>

          <p>
            ${data.manifesto}
          </p>

          <p>
            Approved:
            ${data.approved}
          </p>

          <button onclick="approveCandidate('${candidateDoc.id}')">
            Approve Candidate
          </button>

        </div>

      `;

      candidateContainer.appendChild(div);

    });

    // TOTAL VOTES
    const voteSnapshot =
      await getDocs(
        collection(db, "votes")
      );

    totalVotes.innerHTML =
      voteSnapshot.size;

  } catch (error) {

    alert(error.message);

  }

}

// APPROVE
window.approveCandidate =
  async function(id) {

    try {

      await updateDoc(

        doc(db, "candidates", id),

        {

          approved: true

        }

      );

      alert(
        "Candidate Approved"
      );

      loadAdminData();

    } catch (error) {

      alert(error.message);

    }

  };

// LOAD
loadAdminData();