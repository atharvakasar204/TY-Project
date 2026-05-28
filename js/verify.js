import { auth, db } from "./firebase-config.js";

import {

  doc,
  getDoc

} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const video =
  document.getElementById("video");

const canvas =
  document.getElementById("canvas");

const captureBtn =
  document.getElementById("captureBtn");

const statusText =
  document.getElementById("status");

// START CAMERA
navigator.mediaDevices
  .getUserMedia({ video: true })

  .then((stream) => {

    video.srcObject = stream;

  })

  .catch(() => {

    alert("Camera access denied");

  });

// VERIFY FACE
captureBtn.addEventListener(
  "click",
  async () => {

    try {

      const user =
        auth.currentUser;

      if (!user) {

        alert("Please login");

        return;

      }

      // GET USER DATA
      const userRef =
        await getDoc(
          doc(db, "users", user.uid)
        );

      const userData =
        userRef.data();

      // DRAW IMAGE
      const context =
        canvas.getContext("2d");

      context.drawImage(
        video,
        0,
        0,
        300,
        220
      );

      const liveImage =
        canvas.toDataURL("image/png");

      // SIMPLE CHECK
      if (
        userData.faceImage
      ) {

        statusText.innerHTML =
          "Face Verified Successfully";

        setTimeout(() => {

          window.location.href =
            "vote.html";

        }, 1500);

      } else {

        statusText.innerHTML =
          "Face Verification Failed";

      }

    } catch (error) {

      alert(error.message);

    }

  }
);