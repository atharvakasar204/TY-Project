import { auth, db } from "./firebase-config.js";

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

      // SKIP ADMIN
      if (
        data.role === "admin"
      ) {

        return;

      }

      const div =
        document.createElement("div");

      div.innerHTML = `

        <h3>
          ${data.fullName}
        </h3>

        <p>
          Email:
          ${data.email}
        </p>

        <p>
          PRN:
          ${data.uniqueId}
        </p>

        <p>
          Verified:
          ${data.isVerified}
        </p>

        <p>
          Voted:
          ${data.hasVoted}
        </p>

        <button onclick="verifyUser('${userDoc.id}')">
          Verify User
        </button>

        <hr>

      `;

      usersContainer.appendChild(div);

    });

    // TOTAL VOTES
    const votesSnapshot =
      await getDocs(
        collection(db, "votes")
      );

    totalVotes.innerHTML =
      votesSnapshot.size;

  } catch (error) {

    alert(error.message);

  }

}

// VERIFY USER
window.verifyUser =
  async function(userId) {

    try {

      await updateDoc(

        doc(db, "users", userId),

        {

          isVerified: true

        }

      );

      alert(
        "User Verified"
      );

      loadAdminData();

    } catch (error) {

      alert(error.message);

    }

  };

// LOAD
loadAdminData();