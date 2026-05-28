import { db } from "./firebase-config.js";

import {

  collection,
  getDocs

} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const resultsContainer =
  document.getElementById(
    "resultsContainer"
  );

async function loadResults() {

  try {

    const voteSnapshot =
      await getDocs(
        collection(db, "votes")
      );

    const voteCount = {};

    voteSnapshot.forEach((doc) => {

      const data = doc.data();

      const candidate =
        data.candidate;

      // COUNT VOTES
      if (!voteCount[candidate]) {

        voteCount[candidate] = 0;

      }

      voteCount[candidate]++;

    });

    // DISPLAY RESULTS
    for (const candidate in voteCount) {

      const div =
        document.createElement("div");

      div.innerHTML = `

        <h3>
          ${candidate}
        </h3>

        <p>
          Votes:
          ${voteCount[candidate]}
        </p>

        <hr>

      `;

      resultsContainer.appendChild(div);

    }

  } catch (error) {

    alert(error.message);

  }

}

loadResults();