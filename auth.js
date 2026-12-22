
import { supabase } from "./supabase.js";

const style = document.createElement("style");

style.textContent = `
  .auth-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(45, 35, 40, 0.55);
    backdrop-filter: blur(7px);
  }

  .auth-card {
    width: 100%;
    max-width: 410px;
    padding: 35px 28px;
    border-radius: 24px;
    background: #fffaf8;
    box-shadow: 0 20px 70px rgba(0,0,0,.18);
    text-align: center;
    font-family: Arial, sans-serif;
  }

  .auth-logo {
    color: #d77d9c;
    font-size: 32px;
    font-weight: 800;
    margin-bottom: 12px;
  }

  .auth-card h2 {
    color: #44343b;
    margin: 0 0 10px;
    font-size: 25px;
  }

  .auth-card p {
    color: #85747c;
    line-height: 1.5;
    font-size: 14px;
    margin-bottom: 22px;
  }

  .auth-card input {
    width: 100%;
    box-sizing: border-box;
    padding: 14px;
    border: 1px solid #ead8df;
    border-radius: 12px;
    background: white;
    font-size: 16px;
    outline: none;
    margin-bottom: 13px;
  }

  .auth-card input:focus {
    border-color: #d77d9c;
  }

  .auth-card button {
    width: 100%;
    border: none;
    border-radius: 12px;
    padding: 14px;
    background: #d77d9c;
    color: white;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
  }

  .auth-card button:disabled {
    opacity: .6;
    cursor: wait;
  }

  .auth-error {
    color: #c0445a !important;
    min-height: 20px;
    margin: 12px 0 0 !important;
  }
`;

document.head.appendChild(style);

const overlay = document.createElement("div");
overlay.className = "auth-overlay";

overlay.innerHTML = `
  <div class="auth-card">
    <div class="auth-logo">Wordly</div>
    <h2>Oyuna xoş gəlmisən!</h2>
    <p>
      Başlamaq üçün özünə bir nickname seç.
      Bu ad digər oyunçular arasında sənə aid olacaq.
    </p>

    <form id="nickname-form">
      <input
        id="nickname-input"
        type="text"
        placeholder="Nickname daxil et"
        minlength="3"
        maxlength="16"
        autocomplete="nickname"
        required
      />

      <button id="nickname-submit" type="submit">
        Oyuna başla
      </button>

      <p id="auth-error" class="auth-error" role="alert"></p>
    </form>
  </div>
`;

document.body.appendChild(overlay);

const form = document.getElementById("nickname-form");
const input = document.getElementById("nickname-input");
const submitButton = document.getElementById("nickname-submit");
const errorElement = document.getElementById("auth-error");

function showError(message) {
  errorElement.textContent = message;
}

function closeRegistration() {
  overlay.remove();
}

async function initializeAuth() {
  try {
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    let session = sessionData.session;

    if (!session) {
      const { data, error } =
        await supabase.auth.signInAnonymously();

      if (error) throw error;

      session = data.session;
    }

    if (!session) {
      throw new Error("İstifadəçi sessiyası yaradıla bilmədi.");
    }

    const { data: player, error: playerError } = await supabase
      .from("players")
      .select("id, nickname")
      .eq("id", session.user.id)
      .maybeSingle();

    if (playerError) throw playerError;

    if (player) {
      closeRegistration();
    }
  } catch (error) {
    showError(
      "Bağlantı xətası: " + error.message
    );

    submitButton.disabled = true;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const nickname = input.value.trim();

  if (nickname.length < 3 || nickname.length > 16) {
    showError("Nickname 3-16 simvol arasında olmalıdır.");
    return;
  }

  if (!/^[\p{L}\p{N}_]+$/u.test(nickname)) {
    showError(
      "Yalnız hərflər, rəqəmlər və alt xətt (_) istifadə et."
    );
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Yaradılır...";
  showError("");

  try {
    const { data: sessionData } =
      await supabase.auth.getSession();

    let session = sessionData.session;

    if (!session) {
      const { data, error } =
        await supabase.auth.signInAnonymously();

      if (error) throw error;

      session = data.session;
    }

    const { error: insertError } = await supabase
      .from("players")
      .insert({
        id: session.user.id,
        nickname: nickname
      });

    if (insertError) {
      if (insertError.code === "23505") {
        throw new Error(
          "Bu nickname artıq istifadə olunur. Başqa ad seç."
        );
      }

      throw insertError;
    }

    closeRegistration();

  } catch (error) {
    showError(error.message);
    submitButton.disabled = false;
    submitButton.textContent = "Oyuna başla";
  }
});

initializeAuth();
