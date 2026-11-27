import { auth, db } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  updateProfile,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { ref, set, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

const $ = (id) => document.getElementById(id);
const authScreen = $("authScreen");
const appScreen = $("appScreen");
const authForm = $("authForm");
const authMessage = $("authMessage");
const submitButton = $("authSubmit");
let mode = "login";

function setMessage(message, type = "error") {
  authMessage.textContent = message;
  authMessage.className = `auth-message ${type}`;
}
function setMode(nextMode) {
  mode = nextMode;
  const registering = mode === "register";
  $("authTitle").textContent = registering ? "Create your account" : "Welcome back";
  $("authSubtitle").textContent = registering ? "Join PankieChat and make it yours." : "Sign in to continue to PankieChat.";
  $("nameField").classList.toggle("hidden", !registering);
  $("displayName").required = registering;
  $("password").autocomplete = registering ? "new-password" : "current-password";
  submitButton.innerHTML = registering ? 'Create account <span>→</span>' : 'Sign in <span>→</span>';
  $("switchPrompt").textContent = registering ? "Already have an account?" : "New to PankieChat?";
  $("switchMode").textContent = registering ? "Sign in" : "Create account";
  setMessage("");
}
$("switchMode").addEventListener("click", () => setMode(mode === "login" ? "register" : "login"));

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = $("email").value.trim();
  const password = $("password").value;
  const displayName = $("displayName").value.trim();
  submitButton.disabled = true;
  submitButton.textContent = mode === "register" ? "Creating account…" : "Signing in…";
  setMessage("");
  try {
    if (mode === "register") {
      if (!displayName) throw new Error("Please enter a display name.");
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName });
      // Database profile write is best-effort until database security rules are configured.
      try {
        await set(ref(db, `users/${credential.user.uid}/profile`), {
          displayName,
          email,
          createdAt: Date.now()
        });
      } catch (databaseError) {
        console.warn("Profile database write skipped. Configure Realtime Database rules to enable it.", databaseError);
      }
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
  } catch (error) {
    const messages = {
      "auth/email-already-in-use": "That email already has an account. Please sign in.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/weak-password": "Choose a password with at least 6 characters.",
      "auth/invalid-credential": "Email or password is incorrect.",
      "auth/user-disabled": "This account has been disabled.",
      "auth/too-many-requests": "Too many attempts. Please wait and try again.",
      "auth/network-request-failed": "Network error. Check your internet connection."
    };
    setMessage(messages[error.code] || error.message || "Something went wrong. Please try again.");
  } finally {
    submitButton.disabled = false;
    setMode(mode);
  }
});

function showApp(user) {
  authScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");
  const name = user.displayName || user.email?.split("@")[0] || "Pankie User";
  $("currentUserName").textContent = name;
  $("currentUserEmail").textContent = user.email || "";
  $("userAvatar").textContent = name.charAt(0).toUpperCase();
}
function showAuth() {
  appScreen.classList.add("hidden");
  authScreen.classList.remove("hidden");
}
async function logout() {
  try { await signOut(auth); }
  catch (error) { alert(error.message || "Could not sign out."); }
}
$("logoutButton").addEventListener("click", logout);
$("logoutButtonMobile").addEventListener("click", logout);

onAuthStateChanged(auth, (user) => {
  if (user) showApp(user);
  else showAuth();
});
