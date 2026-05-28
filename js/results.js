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

      const data =
        doc.data();

      const candidate =
        data.candidate;

      if (!voteCount[candidate]) {

        voteCount[candidate] = 0;

      }

      voteCount[candidate]++;

    });

    // SORT
    const sorted =
      Object.entries(voteCount)

      .sort(
        (a, b) => b[1] - a[1]
      );

    resultsContainer.innerHTML = "";

    sorted.forEach((item) => {

      const div =
        document.createElement("div");

      div.innerHTML = `

        <div style="
          border:1px solid #ccc;
          padding:15px;
          margin-bottom:20px;
          border-radius:10px;
        ">

          <h2>
            ${item[0]}
          </h2>

          <h3>
            Votes:
            ${item[1]}
          </h3>

        </div>

      `;

      resultsContainer.appendChild(div);

    });

  } catch (error) {

    alert(error.message);

  }

}

loadResults();