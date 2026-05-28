import { auth, db } from "./firebase-config.js";

import {

  doc,
  getDoc,
  updateDoc,
  addDoc,
  collection

} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const voteForm =
  document.getElementById("voteForm");

voteForm.addEventListener(
  "submit",
  async (e) => {

    e.preventDefault();

    try {

      const user =
        auth.currentUser;

      if (!user) {

        alert("Please login");

        return;

      }

      // GET USER
      const userRef =
        await getDoc(
          doc(db, "users", user.uid)
        );

      const userData =
        userRef.data();

      // CHECK ALREADY VOTED
      if (
        userData.hasVoted === true
      ) {

        alert(
          "You already voted"
        );

        return;

      }

      // GET SELECTED
      const selected =
        document.querySelectorAll(
          'input[name="candidate"]:checked'
        );

      // EXACTLY 2
      if (selected.length !== 2) {

        alert(
          "Please select exactly 2 candidates"
        );

        return;

      }

      // STORE VOTES
      for (let i = 0; i < selected.length; i++) {

        await addDoc(

          collection(db, "votes"),

          {

            userId:
              user.uid,

            candidate:
              selected[i].value,

            time:
              new Date()

          }

        );

      }

      // UPDATE USER
      await updateDoc(

        doc(db, "users", user.uid),

        {

          hasVoted: true

        }

      );

      alert(
        "Vote Submitted Successfully"
      );

      window.location.href =
        "results.html";

    } catch (error) {

      alert(error.message);

    }

  }
);