import { auth, db } from "./firebase-config.js";

import {

  collection,
  addDoc

} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const candidateForm =
  document.getElementById(
    "candidateForm"
  );

candidateForm.addEventListener(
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

      const candidateName =
        document.getElementById(
          "candidateName"
        ).value;

      const partyName =
        document.getElementById(
          "partyName"
        ).value;

      const manifesto =
        document.getElementById(
          "manifesto"
        ).value;

      const photoFile =
        document.getElementById(
          "candidatePhoto"
        ).files[0];

      // IMAGE CHECK
      if (!photoFile) {

        alert(
          "Please upload photo"
        );

        return;

      }

      // CONVERT TO BASE64
      const reader =
        new FileReader();

      reader.readAsDataURL(
        photoFile
      );

      reader.onload =
        async () => {

        const base64Photo =
          reader.result;

        // SAVE CANDIDATE
        await addDoc(

          collection(
            db,
            "candidates"
          ),

          {

            userId:
              user.uid,

            candidateName:
              candidateName,

            partyName:
              partyName,

            manifesto:
              manifesto,

            photo:
              base64Photo,

            approved:
              false

          }

        );

        alert(
          "Application Submitted"
        );

        window.location.href =
          "vote.html";

      };

    } catch (error) {

      alert(error.message);

    }

  }
);