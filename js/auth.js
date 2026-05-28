import { auth, db } from "./firebase-config.js";

import {

  createUserWithEmailAndPassword,
  signInWithEmailAndPassword

} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";

import {

  doc,
  setDoc,
  getDoc

} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

// ---------------- REGISTER ----------------

const registerForm =
  document.getElementById("registerForm");

if (registerForm) {

  registerForm.addEventListener(
    "submit",
    async (e) => {

      e.preventDefault();

      try {

        const fullName =
          document.getElementById(
            "fullName"
          ).value;

        const email =
          document.getElementById(
            "email"
          ).value;

        const password =
          document.getElementById(
            "password"
          ).value;

        const phone =
          document.getElementById(
            "phone"
          ).value;

        const age =
          document.getElementById(
            "age"
          ).value;

        const uniqueId =
          document.getElementById(
            "uniqueId"
          ).value;

        const faceImage =
          document.getElementById(
            "faceImage"
          ).files[0];

        // CHECK IMAGE
        if (!faceImage) {

          alert(
            "Please upload face image"
          );

          return;

        }

        // CREATE USER
        const userCredential =
          await createUserWithEmailAndPassword(
            auth,
            email,
            password
          );

        const user =
          userCredential.user;

        // CONVERT IMAGE TO BASE64
        const reader =
          new FileReader();

        reader.readAsDataURL(
          faceImage
        );

        reader.onload =
          async () => {

          const base64Image =
            reader.result;

          // SAVE USER DATA
          await setDoc(
            doc(
              db,
              "users",
              user.uid
            ),

            {

              fullName:
                fullName,

              email:
                email,

              phone:
                phone,

              age:
                age,

              uniqueId:
                uniqueId,

              faceImage:
                base64Image,

              role:
                "user",

              isVerified:
                true,

              hasVoted:
                false

            }

          );

          alert(
            "Registration Successful"
          );

          window.location.href =
            "login.html";

        };

      } catch (error) {

        alert(
          error.message
        );

      }

    }

  );

}

// ---------------- LOGIN ----------------

const loginForm =
  document.getElementById("loginForm");

if (loginForm) {

  loginForm.addEventListener(
    "submit",
    async (e) => {

      e.preventDefault();

      try {

        const email =
          document.getElementById(
            "loginEmail"
          ).value;

        const password =
          document.getElementById(
            "loginPassword"
          ).value;

        // LOGIN USER
        const userCredential =
          await signInWithEmailAndPassword(
            auth,
            email,
            password
          );

        const user =
          userCredential.user;

        // GET USER DATA
        const userRef =
          await getDoc(
            doc(
              db,
              "users",
              user.uid
            )
          );

        const userData =
          userRef.data();

        // CHECK USER EXISTS
        if (!userData) {

          alert(
            "User data not found"
          );

          return;

        }

        // ADMIN LOGIN
        if (
          userData.role ===
          "admin"
        ) {

          window.location.href =
            "admin.html";

        }

        // USER LOGIN
        else {

          // CHECK VOTED
          if (
            userData.hasVoted ===
            true
          ) {

            alert(
              "You already voted"
            );

            window.location.href =
              "results.html";

          }

          else {

            // FACE VERIFY PAGE
            window.location.href =
              "verify-face.html";

          }

        }

      } catch (error) {

        alert(
          error.message
        );

      }

    }

  );

}